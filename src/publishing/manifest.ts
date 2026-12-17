import { createHash } from 'node:crypto'

export type View = 'preview' | 'published'

export type SnapshotDiagram = {
  hash: string
  alt: string
  width: number | null
  height: number | null
  mimeType: 'image/png' | 'image/jpeg' | 'image/webp'
}

type ArticleNode = { type: string; version: number; [key: string]: unknown }
type Alignment = '' | 'left' | 'right' | 'center' | 'justify' | 'start' | 'end'
type Article = {
  root: {
    type: 'root'
    version: number
    children: ArticleNode[]
    direction: 'ltr' | 'rtl' | null
    format: Alignment
    indent: number
  }
}

export type SnapshotProject = {
  slug: string
  title: string
  description: string
  diagram: SnapshotDiagram | null
  engineeringDecisions: Article | null
  demoType: 'app' | 'video' | 'none'
  demoURL: string | null
  repositoryURL: string | null
}

export type JournalEntrySummary = {
  slug: string
  title: string
  publishedAt: string | null
}

export type SnapshotJournalEntry = JournalEntrySummary & { body: Article | null }

export type Snapshot = {
  version: 1 | 2
  view: View
  revision: string
  projects: SnapshotProject[]
  journalEntries: SnapshotJournalEntry[]
}

export function sha256(value: string | Buffer) {
  return createHash('sha256').update(value).digest('hex')
}

export function validSlug(value: unknown): value is string {
  return typeof value === 'string' && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(value)
}

export function validURL(value: unknown): value is string {
  if (typeof value !== 'string' || !URL.canParse(value)) return false
  const url = new URL(value)
  return url.protocol === 'https:' && !url.username && !url.password
}

function check(ok: unknown): asserts ok {
  if (!ok) throw new Error('Invalid content snapshot')
}

function object(value: unknown): asserts value is Record<string, unknown> {
  check(value && typeof value === 'object' && !Array.isArray(value))
}

function layout(node: Record<string, unknown>): Pick<Article['root'], 'direction' | 'format' | 'indent'> {
  const { direction, format, indent } = node
  check(direction === 'ltr' || direction === 'rtl' || direction == null)
  check(typeof format === 'string' && ['', 'left', 'right', 'center', 'justify', 'start', 'end'].includes(format))
  check(typeof indent === 'number' && Number.isSafeInteger(indent) && indent >= 0)
  return { direction: direction ?? null, format: format as Alignment, indent }
}

// Keep only what the site renders. Lexical can also contain embedded
// documents, arbitrary attributes and links to internal CMS records.
function articleNode(node: unknown): ArticleNode {
  object(node)
  const { type, version } = node
  check(typeof type === 'string' && typeof version === 'number')
  const base = { type, version }
  if (type === 'linebreak' || type === 'horizontalrule' || type === 'tab') return base
  if (type === 'text') {
    check(typeof node.text === 'string' && Number.isSafeInteger(node.format))
    return { ...base, text: node.text, format: node.format }
  }
  check(Array.isArray(node.children))
  const element = { ...base, ...layout(node), children: node.children.map(articleNode) }
  switch (type) {
    case 'paragraph':
    case 'quote':
      return element
    case 'heading':
      check(typeof node.tag === 'string' && /^h[1-6]$/.test(node.tag))
      return { ...element, tag: node.tag }
    case 'list':
      check(node.tag === 'ul' || node.tag === 'ol')
      check(node.listType === 'number' || node.listType === 'bullet' || node.listType === 'check')
      return { ...element, tag: node.tag, listType: node.listType }
    case 'listitem':
      check(Number.isSafeInteger(node.value))
      return { ...element, value: node.value, checked: node.checked === true }
    case 'link':
    case 'autolink': {
      const { fields } = node
      object(fields)
      check(validURL(fields.url) && fields.linkType !== 'internal')
      return { ...element, fields: { linkType: 'custom', url: fields.url, newTab: fields.newTab === true } }
    }
    default:
      throw new Error('Unsupported article node')
  }
}

export function article(value: unknown): Article {
  object(value)
  const { root } = value
  object(root)
  check(root.type === 'root' && typeof root.version === 'number' && Array.isArray(root.children))
  return {
    root: { type: 'root', version: root.version, ...layout(root), children: root.children.map(articleNode) },
  }
}

function hasText(node: ArticleNode): boolean {
  return node.type === 'text'
    ? typeof node.text === 'string' && node.text.trim().length > 0
    : Array.isArray(node.children) && node.children.some(hasText)
}

export function publishedJournalBody(value: unknown): Article {
  const body = article(value)
  check(body.root.children.some(hasText))
  return body
}

export function journalEntry(value: unknown, view: View): SnapshotJournalEntry {
  object(value)
  const { slug, title, publishedAt } = value
  check(validSlug(slug) && typeof title === 'string' && title.trim())
  check(publishedAt === null || (typeof publishedAt === 'string' &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(publishedAt) &&
    Number.isFinite(Date.parse(publishedAt)) && new Date(publishedAt).toISOString() === publishedAt))
  if (view === 'published') {
    check(publishedAt !== null)
    return { slug, title, publishedAt, body: publishedJournalBody(value.body) }
  }
  return { slug, title, publishedAt, body: value.body === null ? null : article(value.body) }
}

export function journalSummary({ slug, title, publishedAt }: JournalEntrySummary): JournalEntrySummary {
  return { slug, title, publishedAt }
}

function dimension(value: unknown) {
  check(value === null || (typeof value === 'number' && Number.isSafeInteger(value) && value > 0))
  return value
}

function diagram(value: unknown): SnapshotDiagram {
  object(value)
  const { hash, alt, mimeType, width, height } = value
  check(typeof hash === 'string' && /^[a-f0-9]{64}$/.test(hash) && typeof alt === 'string')
  check(mimeType === 'image/png' || mimeType === 'image/jpeg' || mimeType === 'image/webp')
  return { hash, alt, width: dimension(width), height: dimension(height), mimeType }
}

function project(value: unknown, view: View): SnapshotProject {
  object(value)
  const { slug, title, description, demoType, demoURL, repositoryURL } = value
  check(validSlug(slug) && typeof title === 'string' && title.trim() && typeof description === 'string')
  check(demoType === 'app' || demoType === 'video' || demoType === 'none')
  check(demoURL === null || validURL(demoURL))
  check(repositoryURL === null || validURL(repositoryURL))
  const image = value.diagram === null ? null : diagram(value.diagram)
  const decisions = value.engineeringDecisions === null ? null : article(value.engineeringDecisions)
  if (view === 'published') {
    check(description.trim() && image?.alt.trim() && decisions?.root.children.length)
    check(demoType === 'none' || demoURL)
  }
  return { slug, title, description, diagram: image, engineeringDecisions: decisions,
    demoType, demoURL: demoType === 'none' ? null : demoURL, repositoryURL }
}

export function createSnapshot(view: View, projectData: unknown[], journalData: unknown[] = []) {
  check(view === 'preview' || view === 'published')
  const projects = projectData.map(item => project(item, view))
  const journalEntries = journalData.map(item => journalEntry(item, view))
  check(new Set(projects.map(item => item.slug)).size === projects.length)
  check(new Set(journalEntries.map(item => item.slug)).size === journalEntries.length)
  journalEntries.sort((a, b) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? '') ||
    a.slug.localeCompare(b.slug, 'en'))
  const content = { version: 2 as const, view, projects, journalEntries }
  return { ...content, revision: sha256(JSON.stringify(content)) }
}

export function parseSnapshot(input: unknown, expected: View): Snapshot {
  object(input)
  check(input.view === expected && Array.isArray(input.projects))
  if (input.version === 1) {
    // Keep the original checksum and diagram directory for legacy snapshots.
    const projects = input.projects.map(item => project(item, expected))
    check(new Set(projects.map(item => item.slug)).size === projects.length)
    const content = { version: 1 as const, view: expected, projects }
    const revision = sha256(JSON.stringify(content))
    check(revision === input.revision)
    return { ...content, revision, journalEntries: [] }
  }
  check(input.version === 2 && Array.isArray(input.journalEntries))
  const snapshot = createSnapshot(expected, input.projects, input.journalEntries)
  check(snapshot.revision === input.revision)
  return snapshot
}
