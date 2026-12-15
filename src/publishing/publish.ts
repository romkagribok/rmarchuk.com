import { constants } from 'node:fs'
import { mkdir, mkdtemp, open, readFile, readdir, realpath, rename, rm, stat, utimes, writeFile } from 'node:fs/promises'
import { basename, isAbsolute, join, sep } from 'node:path'
import type { Payload } from 'payload'
import sharp from 'sharp'
import type { Project } from '../payload-types'
import { article, createSnapshot, parseSnapshot, sha256, validSlug, validURL } from './manifest'
import type { Snapshot, SnapshotDiagram, SnapshotProject, View } from './manifest'

type Status = { revision: string | null; error: string | null; skipped: number }
export type PublicationStatus = Record<View, Status>

// Both project revisions and populated diagram records come from one committed
// database snapshot. Uploads are immutable, so file IO can follow the commit.
async function projects(cms: Payload, view: View) {
  const transactionID = await cms.db.beginTransaction({ isolationLevel: 'repeatable read', accessMode: 'read only' })
  if (transactionID == null) throw new Error('Transactions required')
  try {
    const { docs } = await cms.find({
      collection: 'projects', pagination: false, depth: 1, sort: ['-createdAt', 'id'],
      overrideAccess: true, req: { transactionID },
      draft: view === 'preview',
      where: view === 'published' ? { _status: { equals: 'published' } } : undefined,
    })
    await cms.db.commitTransaction(transactionID)
    return docs
  } catch (error) {
    await cms.db.rollbackTransaction(transactionID)
    throw error
  }
}

async function loadImage(image: Project['diagram'], uploads: string, media: Map<string, Buffer>): Promise<SnapshotDiagram> {
  if (!image || typeof image !== 'object') throw new Error('Missing diagram')
  const { filename, mimeType, alt } = image
  if (!filename || basename(filename) !== filename) throw new Error('Invalid diagram')
  if (mimeType !== 'image/png' && mimeType !== 'image/jpeg' && mimeType !== 'image/webp') {
    throw new Error('Unknown diagram format')
  }
  const file = await open(join(uploads, filename), constants.O_RDONLY | constants.O_NOFOLLOW)
  try {
    const bytes = await file.readFile()
    const { format, width, height } = await sharp(bytes).metadata()
    if ('image/' + format !== mimeType || (image.filesize != null && bytes.length !== image.filesize)) {
      throw new Error('Damaged diagram')
    }
    const hash = sha256(bytes)
    media.set(hash, bytes)
    return { hash, alt, width, height, mimeType }
  } finally {
    await file.close()
  }
}

async function collect(cms: Payload, view: View, uploads: string) {
  const entries: SnapshotProject[] = []
  const media = new Map<string, Buffer>()
  const seen = new Set<string>()
  let skipped = 0
  for (const doc of await projects(cms, view)) {
    try {
      if (view === 'published' && doc._status !== 'published') throw new Error('Unexpected draft')
      if (!validSlug(doc.slug) || seen.has(doc.slug)) throw new Error('Missing or duplicate slug')
      const demoType = doc.demoType ?? 'none'
      const demoURL = demoType === 'none' ? null : doc.demoURL || null
      const repositoryURL = doc.repositoryURL || null
      if (view === 'published' && ((repositoryURL && !validURL(repositoryURL)) || (demoURL && !validURL(demoURL)))) {
        throw new Error('Invalid link')
      }
      const entry = {
        slug: doc.slug,
        title: doc.title?.trim() || (view === 'preview' ? doc.slug : ''),
        description: doc.description ?? '',
        engineeringDecisions: doc.engineeringDecisions ? article(doc.engineeringDecisions) : null,
        demoType, demoURL: validURL(demoURL) ? demoURL : null,
        repositoryURL: validURL(repositoryURL) ? repositoryURL : null,
        diagram: doc.diagram ? await loadImage(doc.diagram, uploads, media) : null,
      }
      entries.push(entry)
      seen.add(doc.slug)
    } catch (error) {
      // An incomplete draft should never suppress the other previews. A broken
      // published entry must keep the previous complete public view in service.
      if (view === 'published') throw error
      skipped++
    }
  }
  return { snapshot: createSnapshot(view, entries), media, skipped }
}

async function current(root: string, view: View) {
  try {
    return parseSnapshot(JSON.parse(await readFile(join(root, 'current.json'), 'utf8')), view)
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null
    throw error
  }
}

// Let in-flight readers finish before retiring old assets. Never remove
// unrelated files or follow directory symlinks.
async function prune(root: string, active: string) {
  const cutoff = Date.now() - 10 * 60_000
  for (const entry of await readdir(root, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name === active || !/^(?:[0-9a-f]{64}|\.pending-\w{6})$/.test(entry.name)) continue
    const dir = join(root, entry.name)
    if ((await stat(dir)).mtimeMs < cutoff) await rm(dir, { recursive: true, force: true })
  }
}

async function intact(root: string, revision: string, media: Map<string, Buffer>) {
  for (const hash of media.keys()) {
    try {
      if (sha256(await readFile(join(root, revision, hash))) !== hash) return false
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return false
      throw error
    }
  }
  return true
}

async function install(root: string, snapshot: Snapshot, media: Map<string, Buffer>, previous: Snapshot | null) {
  const target = join(root, snapshot.revision)
  const pending = await mkdtemp(join(root, '.pending-'))
  try {
    // A revision can recur after an undo or restart. Replacing its files by
    // hash is safe and keeps open file descriptors valid.
    await mkdir(target, { recursive: true })
    for (const [hash, bytes] of media) {
      const path = join(pending, hash)
      await writeFile(path, bytes)
      if (sha256(await readFile(path)) !== hash) throw new Error('Diagram verification failed')
      await rename(path, join(target, hash))
    }
    const manifest = join(pending, 'current.json')
    await writeFile(manifest, JSON.stringify(snapshot))
    if ((await current(root, snapshot.view))?.revision !== previous?.revision) throw new Error('Stale publication')
    if (previous) {
      const now = new Date()
      try {
        await utimes(join(root, previous.revision), now, now)
      } catch (error) {
        // Missing old files must never block a withdrawal.
        if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
      }
    }
    await rename(manifest, join(root, 'current.json'))
  } finally {
    await rm(pending, { recursive: true, force: true })
  }
}

async function refresh(cms: Payload, root: string, uploads: string, view: View): Promise<Status> {
  let revision = null
  let failure = 'Cannot read the current snapshot.'
  try {
    const previous = await current(root, view)
    revision = previous?.revision ?? null
    failure = 'Cannot build snapshot. Check database, project fields and media.'
    const { snapshot, media, skipped } = await collect(cms, view, uploads)
    failure = 'Cannot install the new snapshot. Check available storage and permissions.'
    if (snapshot.revision !== revision || !(await intact(root, revision, media))) {
      await install(root, snapshot, media, previous)
    }
    revision = snapshot.revision
    failure = 'Snapshot is current but retiring older files failed.'
    await prune(root, revision)
    return { revision, skipped, error: null }
  } catch {
    // Database and filesystem exceptions may include private values.
    return { revision, skipped: 0, error: failure }
  }
}

async function reconcile(cms: Payload): Promise<PublicationStatus> {
  const { PREVIEW_ROOT, PUBLISHED_ROOT, DIAGRAM_DIRECTORY } = process.env
  if (!PREVIEW_ROOT || !PUBLISHED_ROOT || !DIAGRAM_DIRECTORY || ![PREVIEW_ROOT, PUBLISHED_ROOT, DIAGRAM_DIRECTORY].every(isAbsolute)) {
    throw new Error('Absolute preview, published and diagram paths are required')
  }
  for (const path of [PREVIEW_ROOT, PUBLISHED_ROOT]) await mkdir(path, { recursive: true })
  const paths = await Promise.all([PREVIEW_ROOT, PUBLISHED_ROOT, DIAGRAM_DIRECTORY].map(path => realpath(path)))
  for (const base of paths) {
    if (base === sep || paths.filter(path => path === base || path.startsWith(base + sep)).length !== 1) {
      throw new Error('Separate content directories required')
    }
  }
  const [preview, published, uploads] = paths
  return {
    published: await refresh(cms, published, uploads, 'published'),
    preview: await refresh(cms, preview, uploads, 'preview'),
  }
}

// The deployment has one writer. Queue requests, never captured records, so a
// delayed retry always reads the current committed state when its turn comes.
let writer = Promise.resolve()
export function publish(cms: Payload): Promise<PublicationStatus> {
  const next = writer.then(() => reconcile(cms))
  writer = next.then(() => {}, () => {})
  return next
}
