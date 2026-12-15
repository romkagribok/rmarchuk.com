import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { basename, join } from 'node:path'
import type { Payload } from 'payload'
import { booksaver } from '../deploy/public/projects/booksaver'
import type { Diagram, Project } from '../src/payload-types'

const filename = 'booksaver-architecture.png'
const alt = 'BookSaver Agent architecture and price monitoring workflow'

// Match the existing local BookSaver editor state. Empty paragraphs render the
// same pending message as the curated page. No other project's validation changes.
const block = { version: 1, direction: null, format: '', indent: 0 } as const
const engineeringDecisions: Project['engineeringDecisions'] = {
  root: {
    ...block, type: 'root',
    children: Array.from({ length: 3 }, () => ({
      ...block, type: 'paragraph', children: [], textFormat: 0, textStyle: '',
    })),
  },
}

function sha256(data: Buffer) {
  return createHash('sha256').update(data).digest('hex')
}

async function diagramHash(cms: Payload, diagram: Diagram) {
  const directory = cms.collections.diagrams.config.upload.staticDir
  if (!directory || !diagram.filename || basename(diagram.filename) !== diagram.filename) {
    throw new Error('Expected a local diagram upload.')
  }
  return sha256(await readFile(join(directory, diagram.filename)))
}

function matchesSource(project: Project) {
  return project._status === 'published' && project.title === booksaver.title &&
    project.description === booksaver.description && project.demoType === 'none' &&
    !project.demoURL && !project.repositoryURL &&
    project.engineeringDecisions?.root.children.every(node =>
      node.type === 'paragraph' && Array.isArray(node.children) && !node.children.length)
}

// One-time bootstrap for a private editor. The operator runs this before
// enabling writes. Replays only compare existing records, never update them.
export async function importProjects(cms: Payload, dryRun: boolean) {
  const bytes = await readFile(join('docs/projects/booksaver', filename))
  const source = { slug: booksaver.slug, diagramSHA256: sha256(bytes) }
  const { docs: [existing] } = await cms.find({
    collection: 'projects', draft: false, depth: 1, limit: 1,
    where: { slug: { equals: source.slug } },
  })
  if (existing) {
    const diagram = existing.diagram
    if (!matchesSource(existing) || !diagram || typeof diagram !== 'object' ||
        diagram.alt !== alt || await diagramHash(cms, diagram) !== source.diagramSHA256) {
      throw new Error('BookSaver differs from the approved release. Review the existing entry before importing.')
    }
    return { ...source, action: 'unchanged', projectID: existing.id, diagramID: diagram.id }
  }

  // A renamed project or a draft must never be recreated as published content.
  const { totalDocs } = await cms.find({ collection: 'projects', draft: true, depth: 0, limit: 1 })
  if (totalDocs) throw new Error('Expected an empty project collection. Review existing projects before importing.')

  // A previous attempt might have completed the upload before project creation failed.
  const { docs: uploads } = await cms.find({
    collection: 'diagrams', depth: 0, pagination: false,
    where: { alt: { equals: alt }, filesize: { equals: bytes.length } },
  })
  let diagram: Diagram | undefined
  for (const upload of uploads) {
    if (await diagramHash(cms, upload) === source.diagramSHA256) {
      diagram = upload
      break
    }
  }
  if (dryRun) return { ...source, action: 'would-create', projectID: null, diagramID: diagram?.id ?? null }

  if (!diagram) {
    diagram = await cms.create({
      collection: 'diagrams', data: { alt },
      file: { name: filename, mimetype: 'image/png', data: bytes, size: bytes.length },
    })
    if (await diagramHash(cms, diagram) !== source.diagramSHA256) {
      throw new Error('BookSaver diagram bytes changed on upload. Stopping before publication.')
    }
  }
  const project = await cms.create({
    collection: 'projects', depth: 0, draft: false,
    data: { ...booksaver, engineeringDecisions, diagram: diagram.id, demoType: 'none', _status: 'published' },
  })
  return { ...source, action: 'created', projectID: project.id, diagramID: diagram.id }
}
