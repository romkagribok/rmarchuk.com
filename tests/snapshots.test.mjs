import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readFile, readdir, rm, stat, symlink, utimes, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import sharp from 'sharp'
import { createSnapshot, parseSnapshot, sha256 } from '../src/publishing/manifest.ts'
import { publish } from '../src/publishing/publish.ts'

const element = { version: 1, direction: null, format: '', indent: 0 }
const text = { type: 'text', version: 1, text: 'Design tradeoffs', format: 0, private: 'excluded' }
const paragraph = { ...element, type: 'paragraph', children: [text] }
const project = {
  slug: 'booksaver', title: 'Public title', description: 'Public description', _status: 'published',
  diagram: { alt: 'Original diagram', filename: 'original.png', mimeType: 'image/png' },
  engineeringDecisions: { root: { ...element, type: 'root', children: [paragraph] } },
  demoType: 'none', demoURL: 'https://excluded.test/old-url', owner: 'excluded',
}

async function setup(t) {
  const dir = await mkdtemp(join(tmpdir(), 'publishing-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const preview = join(dir, 'preview'), published = join(dir, 'published'), uploads = join(dir, 'uploads')
  for (const [key, path] of Object.entries({ PREVIEW_ROOT: preview, PUBLISHED_ROOT: published, DIAGRAM_DIRECTORY: uploads })) {
    const old = process.env[key]
    t.after(() => { if (old === undefined) delete process.env[key]; else process.env[key] = old })
    process.env[key] = path
  }
  await mkdir(uploads)
  for (const [file, color] of [['original', 'purple'], ['draft', 'seagreen']]) {
    await sharp({ create: { width: 8, height: 5, channels: 3, background: color } }).png().toFile(join(uploads, file + '.png'))
  }
  const read = async view => parseSnapshot(JSON.parse(await readFile(join(dir, view, 'current.json'), 'utf8')), view)
  const cms = {
    published: [structuredClone(project)],
    preview: [{ ...structuredClone(project), _status: 'draft', title: 'Private title',
      diagram: { ...project.diagram, alt: 'Private diagram', filename: 'draft.png' } }],
    db: {
      async beginTransaction(options) {
        assert.deepEqual(options, { isolationLevel: 'repeatable read', accessMode: 'read only' })
        return 'transaction-id'
      },
      async commitTransaction(id) { assert.equal(id, 'transaction-id') },
      async rollbackTransaction(id) { assert.equal(id, 'transaction-id') },
    },
    async find({ draft, where, req, pagination }) {
      assert.equal(req.transactionID, 'transaction-id')
      assert.equal(pagination, false)
      assert.deepEqual(where, draft ? undefined : { _status: { equals: 'published' } })
      return { docs: structuredClone(draft ? this.preview : this.published) }
    },
  }
  return { read, cms, uploads, published, preview }
}

test('a published revision and replacement draft remain separate and repeatable', async t => {
  const { cms, read, published, preview, uploads } = await setup(t)
  const status = await publish(cms)
  assert.equal(status.preview.error, null)
  assert.equal(status.published.error, null)
  const live = await read('published'), draft = await read('preview')
  assert.equal(live.projects[0].title, project.title)
  assert.equal(draft.projects[0].title, 'Private title')
  assert.doesNotMatch(JSON.stringify(live), /Private|excluded|original\.png|_status/)
  const hash = live.projects[0].diagram.hash
  assert.equal(hash, sha256(await readFile(join(uploads, 'original.png'))))
  assert.deepEqual(await readdir(join(published, live.revision)), [hash])
  assert.notEqual(hash, draft.projects[0].diagram.hash)
  assert.deepEqual(await readdir(join(preview, draft.revision)), [draft.projects[0].diagram.hash])
  const path = join(published, 'current.json')
  const inode = (await stat(path)).ino
  assert.deepEqual(await publish(cms), status)
  assert.equal((await stat(path)).ino, inode)
  assert.throws(() => parseSnapshot(draft, 'published'))
  assert.throws(() => parseSnapshot({ ...live, revision: 'bad' }, 'published'))
  assert.throws(() => parseSnapshot({ ...live, projects: [] }, 'published'))
  assert.throws(() => createSnapshot('published', [...live.projects, ...live.projects]))
})

test('incomplete and invalid drafts cannot hide other entries or crash the preview', async t => {
  const { cms, read } = await setup(t)
  cms.preview.push({ slug: 'next' }, { title: 'No slug' }, { slug: '../path' }, { slug: 'booksaver' })
  const status = await publish(cms)
  assert.equal(status.preview.skipped, 3)
  const { projects } = await read('preview')
  assert.deepEqual(projects.map(p => p.slug), ['booksaver', 'next'])
  assert.equal(projects[1].diagram, null)
  assert.equal(projects[1].engineeringDecisions, null)
  assert.equal(projects[1].title, 'next')
  assert.equal((await read('published')).projects.length, 1)
})

test('failed refresh leaves the last good view active and safely retries', async t => {
  const { cms, read, uploads } = await setup(t)
  const previous = await publish(cms)
  const original = await read('published')
  await symlink(join(uploads, 'draft.png'), join(uploads, 'invalid.png'))
  cms.preview[0].title = 'Draft was saved'
  for (const bad of [
    { diagram: { ...project.diagram, filename: 'invalid.png' } },
    { diagram: { ...project.diagram, filename: '../draft.png' } },
    { diagram: { ...project.diagram, filename: 'missing.png' } },
    { diagram: { ...project.diagram, mimeType: 'image/webp' } },
    { repositoryURL: 'javascript:alert(1)' },
    { _status: 'draft' },
  ]) {
    cms.published = [{ ...project, ...bad }]
    const status = await publish(cms)
    assert.ok(status.published.error)
    assert.equal(status.published.revision, previous.published.revision)
    assert.deepEqual(await read('published'), original)
    assert.equal((await read('preview')).projects[0].title, 'Draft was saved')
  }
  const { find } = cms
  cms.find = async () => { throw new Error('simulated database password') }
  const failed = await publish(cms)
  assert.ok(failed.preview.error && failed.published.error)
  assert.doesNotMatch(JSON.stringify(failed), /password/)
  cms.find = find
  cms.published = [{ ...project, title: 'Corrected' }]
  assert.equal((await publish(cms)).published.error, null)
  assert.equal((await read('published')).projects[0].title, 'Corrected')
})

test('concurrent requests reread committed changes and never reactivate a stale job', async t => {
  const { cms, read, published } = await setup(t)
  const { find } = cms
  const started = Promise.withResolvers(), proceed = Promise.withResolvers()
  cms.find = async function (opts) {
    const result = await find.call(this, opts)
    if (!opts.draft) {
      started.resolve()
      await proceed.promise
    }
    return result
  }
  const first = publish(cms)
  await started.promise
  const second = publish(cms)
  cms.published = []
  proceed.resolve()
  const [old, latest] = await Promise.all([first, second])
  assert.ok(old.published.revision && latest.published.revision)
  assert.notEqual(old.published.revision, latest.published.revision)
  assert.deepEqual((await read('published')).projects, [])
  const retired = join(published, old.published.revision)
  assert.ok((await stat(retired)).isDirectory())
  await utimes(retired, 1, 1)
  await publish(cms)
  await assert.rejects(stat(retired), { code: 'ENOENT' })
  assert.equal((await read('published')).revision, latest.published.revision)
})

test('unexpected pointer changes reject a stale publication', async t => {
  const { cms, published, read } = await setup(t)
  const { find } = cms
  cms.find = async function (opts) {
    if (!opts.draft) await writeFile(join(published, 'current.json'), JSON.stringify(createSnapshot('published', [])))
    return find.call(this, opts)
  }
  assert.ok((await publish(cms)).published.error)
  assert.deepEqual((await read('published')).projects, [])
})

test('reject overlapping mounts, unsafe links and unsupported articles', async t => {
  const { cms, published } = await setup(t)
  await publish(cms)
  const nodes = cms.published[0].engineeringDecisions.root.children
  for (const node of [
    { ...element, type: 'upload', children: [] },
    { ...element, type: 'link', children: [text], fields: { url: 'javascript:alert(1)' } },
  ]) {
    nodes[0] = node
    assert.ok((await publish(cms)).published.error)
  }
  process.env.PREVIEW_ROOT = join(published, 'private')
  await assert.rejects(publish(cms), /Separate/)
  process.env.PREVIEW_ROOT = published
  await assert.rejects(publish(cms), /Separate/)
})

test('repair damaged files on unchanged input and withdraw even with a missing directory', async t => {
  const { cms, read, published } = await setup(t)
  const status = await publish(cms)
  const live = await read('published')
  const dir = join(published, live.revision)
  const hash = live.projects[0].diagram.hash
  const image = join(dir, hash)
  await writeFile(image, 'damaged')
  assert.deepEqual(await publish(cms), status)
  assert.equal(sha256(await readFile(image)), hash)
  await rm(dir, { recursive: true })
  assert.deepEqual(await publish(cms), status)
  assert.equal(sha256(await readFile(image)), hash)
  await rm(dir, { recursive: true })
  cms.published = []
  assert.equal((await publish(cms)).published.error, null)
  assert.deepEqual((await read('published')).projects, [])
})
