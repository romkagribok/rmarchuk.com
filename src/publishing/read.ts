import { readFile } from 'node:fs/promises'
import { isAbsolute, join } from 'node:path'
import { cache } from 'react'
import { journalSummary, parseSnapshot, sha256 } from './manifest'

// React's request cache pins metadata and page rendering to the same revision.
// The mount and view come exclusively from the deployment, never the request.
export const currentSnapshot = cache(async () => {
  const { CONTENT_ROOT: root, CONTENT_VIEW: view } = process.env
  if (!root || !isAbsolute(root) || (view !== 'published' && view !== 'preview')) {
    throw new Error('Reader content mount and view are required.')
  }
  const raw = await readFile(join(root, 'current.json'), 'utf8')
  return { root, snapshot: parseSnapshot(JSON.parse(raw), view) }
})

export async function listProjects() {
  const { snapshot } = await currentSnapshot()
  return snapshot.projects.map(({ slug, title, description }) => ({ slug, title, description }))
}

export async function getProject(slug: string) {
  const { snapshot } = await currentSnapshot()
  return snapshot.projects.find(project => project.slug === slug) ?? null
}

export async function listJournalEntries() {
  const { snapshot } = await currentSnapshot()
  return snapshot.journalEntries.map(journalSummary)
}

export async function getJournalEntry(slug: string) {
  const { snapshot } = await currentSnapshot()
  return snapshot.journalEntries.find(entry => entry.slug === slug) ?? null
}

export async function readDiagram(slug: string) {
  const { root, snapshot } = await currentSnapshot()
  const diagram = snapshot.projects.find(project => project.slug === slug)?.diagram
  if (!diagram) return null

  // Only the active manifest can address a file. Old revisions and raw
  // filenames must never resolve through a public URL.
  const data = await readFile(join(root, snapshot.revision, diagram.hash))
  if (sha256(data) !== diagram.hash) {
    throw new Error('Diagram checksum mismatch.')
  }
  return { data, mimeType: diagram.mimeType }
}
