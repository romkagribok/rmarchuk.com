// Run on Node 24 after sh deploy/build-reader.sh. No editor or database needed.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdir, mkdtemp, rename, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import sharp from 'sharp'
import { createSnapshot, sha256 } from '../src/publishing/manifest.ts'
import { runReader } from './run-reader.mjs'

async function example(title, color) {
  const bytes = await sharp({ create: { width: 12, height: 8, channels: 3, background: color } }).png().toBuffer()
  const hash = createHash('sha256').update(bytes).digest('hex')
  const element = { version: 1, direction: 'ltr', format: '', indent: 0 }
  const engineeringDecisions = {
    root: { ...element, type: 'root', children: [
      { ...element, type: 'paragraph', children: [
        { type: 'text', version: 1, text: title + ' decisions', format: 0, detail: 0, mode: 'normal', style: '' },
      ] },
    ] },
  }
  const project = {
    slug: 'booksaver', title, description: title + ' description',
    demoType: 'none', demoURL: null, repositoryURL: null, engineeringDecisions,
    diagram: { hash, alt: title + ' diagram', width: 12, height: 8, mimeType: 'image/png' },
  }
  return { project, bytes }
}

async function install(root, view, fixture, { legacy = false, journalEntries = [] } = {}) {
  let snapshot = createSnapshot(view, fixture ? [fixture.project] : [], journalEntries)
  if (legacy) {
    const content = { version: 1, view, projects: snapshot.projects }
    snapshot = { ...content, revision: sha256(JSON.stringify(content)) }
  }
  if (fixture?.project.diagram) {
    const dir = join(root, snapshot.revision)
    await mkdir(dir, { recursive: true })
    await writeFile(join(dir, fixture.project.diagram.hash), fixture.bytes)
  }
  await writeFile(join(root, 'next.json'), JSON.stringify(snapshot))
  await rename(join(root, 'next.json'), join(root, 'current.json'))
  return snapshot
}

test('reader serves one mounted view, updates without a build and fails closed', { timeout: 45000 }, async t => {
  const dir = await mkdtemp(join(tmpdir(), 'portfolio-readers-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const published = join(dir, 'published')
  const preview = join(dir, 'preview')
  await mkdir(published)
  await mkdir(preview)
  const original = await example('Original', 'red')
  const draft = await example('Private revision', 'blue')
  const journalPath = '/journal/real-entry'
  const entry = {
    slug: 'real-entry', title: 'Published Journal fixture', publishedAt: '2026-12-15T00:00:00.000Z',
    body: original.project.engineeringDecisions,
  }
  const replacement = { ...entry, title: 'Draft Journal fixture', body: draft.project.engineeringDecisions }
  const first = await install(published, 'published', original, { legacy: true })
  const second = await install(preview, 'preview', draft, { journalEntries: [replacement] })
  const live = await runReader(t, published, 'published')
  const staging = await runReader(t, preview, 'preview')
  const article = '/projects/booksaver'
  const diagrams = [article + '/diagram', article + '/diagram.png']
  const health = await live('/health')
  assert.deepEqual(await health.json(), { view: 'published', format: 1, revision: first.revision })
  assert.match(health.headers.get('cache-control'), /no-store/)
  assert.deepEqual(await (await staging('/health')).json(), { view: 'preview', format: 2, revision: second.revision })
  assert.equal((await live('/journal')).status, 200)
  assert.equal((await live(journalPath + '?draft=true', { Cookie: 'preview=true' })).status, 404)
  assert.match(await (await staging('/journal')).text(), /Draft Journal fixture/)
  assert.match(await (await staging(journalPath)).text(), /Private revision decisions/)

  for (const path of ['/projects', article]) {
    assert.match(await (await staging(path)).text(), /Private revision/)
    for (const headers of [{}, { RSC: '1', Cookie: 'preview=true' }]) {
      const response = await live(path + '?draft=true', headers)
      assert.equal(response.status, 200)
      assert.match(response.headers.get('cache-control'), /no-store/)
      const body = await response.text()
      assert.match(body, /Original/)
      assert.doesNotMatch(body, /Private revision/)
      if (headers.RSC) assert.match(response.headers.get('content-type'), /text\/x-component/)
    }
  }
  const body = await (await live(article)).text()
  assert.match(body, /<title>Original/)
  assert.match(body, /Original decisions/)
  for (const path of diagrams) {
    const response = await live(path)
    assert.match(response.headers.get('cache-control'), /no-store/)
    assert.equal(response.headers.get('content-type'), 'image/png')
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), original.bytes)
    assert.deepEqual(Buffer.from(await (await staging(path)).arrayBuffer()), draft.bytes)
  }
  for (const path of ['/admin', '/api/projects', '/api/journal-entries', '/api/users/first-register', '/current.json',
    '/' + first.revision + '/' + original.project.diagram.hash,
    '/_next/image?url=%2Fprojects%2Fbooksaver%2Fdiagram&w=640&q=75']) {
    assert.equal((await live(path)).status, 404, path)
  }

  const incomplete = { ...draft.project, description: '', engineeringDecisions: null, diagram: null }
  await install(preview, 'preview', { project: incomplete })
  assert.match(await (await staging(article)).text(), /Coming soon/)
  assert.equal((await staging(diagrams[0])).status, 404)

  await install(published, 'published', draft, { journalEntries: [entry] })
  assert.match(await (await live(article)).text(), /Private revision decisions/)
  assert.match(await (await live('/journal')).text(), /Published Journal fixture/)
  assert.match(await (await live(journalPath)).text(), /Original decisions/)
  assert.doesNotMatch(await (await live('/journal')).text(), /Draft Journal fixture/)
  await install(published, 'published', null)
  assert.doesNotMatch(await (await live('/projects')).text(), /Private revision/)
  for (const path of [article, ...diagrams, journalPath]) assert.equal((await live(path)).status, 404, path)

  // Simulate a preview volume accidentally mounted in the public reader.
  await install(published, 'preview', { project: incomplete })
  assert.equal((await live('/health')).status, 503)
  assert.equal((await live(diagrams[0])).status, 503)
})
