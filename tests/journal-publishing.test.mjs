// Run on Node 24 using a local PostgreSQL 17 admin URL.
import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import test from 'node:test'
import { parseSnapshot } from '../src/publishing/manifest.ts'
import { publish } from '../src/publishing/publish.ts'
import { runReader } from './run-reader.mjs'
import { isolatedEditor } from './publishing.mjs'

test('Journal editor and publisher keep drafts private and preserve first publication', { timeout: 45000 }, async t => {
  const cms = await isolatedEditor(t)
  const { getJournalEntry, listJournalEntries } = await import('../src/journal.ts')
  const owner = await cms.create({
    collection: 'users', data: { email: 'journal-owner@example.test', password: randomBytes(24).toString('hex') },
  })
  const collection = 'journal-entries'
  const slug = 'test-entry'
  const fixDate = '2000-01-01T00:00:00.000Z'
  const saveDraft = { collection, user: owner, overrideAccess: false, draft: true }
  await assert.rejects(cms.create({ ...saveDraft, user: null, data: {} }), { status: 403 })
  const initial = await cms.create({ ...saveDraft, data: {} })
  assert.equal(initial._status, 'draft')
  assert.equal(initial.publishedAt, null)
  const target = { collection, user: owner, overrideAccess: false, id: initial.id }
  const save = data => cms.update({ ...target, draft: true, data })
  const change = data => cms.update({ ...target, draft: false, data })
  await assert.rejects(cms.find({ collection, overrideAccess: false, draft: true }), { status: 403 })
  await assert.rejects(cms.findVersions({ collection, overrideAccess: false }), { status: 403 })
  assert.equal((await cms.findVersions({ collection, overrideAccess: false, user: owner })).totalDocs, 1)

  const layout = { version: 1, direction: null, format: '', indent: 0 }
  const body = text => ({ root: { ...layout, type: 'root', children: [
    { ...layout, type: 'paragraph', children: [
      { type: 'text', version: 1, text, format: 0, detail: 0, mode: 'normal', style: '' },
    ] },
  ] } })
  const snapshot = async view => {
    const root = view === 'preview' ? process.env.PREVIEW_ROOT : process.env.PUBLISHED_ROOT
    return parseSnapshot(JSON.parse(await readFile(join(root, 'current.json'), 'utf8')), view)
  }
  await save({ title: 'First draft', slug, body: body('Unreleased'), publishedAt: fixDate })
  const first = await publish(cms)
  assert.equal(first.published.error, null)
  assert.equal(first.preview.error, null)
  assert.equal((await snapshot('preview')).journalEntries[0].title, 'First draft')
  assert.deepEqual((await snapshot('published')).journalEntries, [])
  assert.deepEqual(await listJournalEntries(), [])
  assert.equal(await getJournalEntry(slug), null)

  const live = await runReader(t, process.env.PUBLISHED_ROOT, 'published')
  const preview = await runReader(t, process.env.PREVIEW_ROOT, 'preview')
  const url = '/journal/' + slug
  assert.match(await (await live('/journal')).text(), /No entries yet/)
  assert.equal((await live(url)).status, 404)
  assert.match(await (await preview(url)).text(), /Unreleased/)

  const invalid = data => assert.rejects(change({ ...data, _status: 'published' }), { status: 400 })
  await invalid({ title: ' ', slug, body: body('Readable') })
  await invalid({ slug: '../bad', body: body('Readable') })
  await invalid({ body: body('   ') })
  await invalid({ body: null })
  await invalid({ body: { root: { ...layout, type: 'root', children: [
    { ...layout, type: 'link', children: body('bad link').root.children, fields: { url: 'http://example.test' } },
  ] } } })
  // Two publish requests starting from the same draft retain one first-publication timestamp.
  const toPublish = { title: 'Released', slug, body: body('Published text'), _status: 'published', publishedAt: fixDate }
  const [released, retry] = await Promise.all([change(toPublish), change(toPublish)])
  assert.notEqual(released.publishedAt, fixDate)
  assert.equal(released.publishedAt, retry.publishedAt)
  assert.ok(released.publishedAt && Number.isFinite(Date.parse(released.publishedAt)))
  assert.deepEqual(await listJournalEntries(), [{ title: 'Released', slug, publishedAt: released.publishedAt }])
  assert.match(JSON.stringify((await getJournalEntry(slug)).body), /Published text/)
  const current = await publish(cms)
  assert.equal(current.published.error, null)

  await assert.rejects(cms.create({
    collection, user: owner, overrideAccess: false, data: toPublish,
  }), { status: 400 })
  const revised = await save({ title: 'Replacement draft', body: body('Revised text'), publishedAt: fixDate })
  assert.equal(revised.publishedAt, released.publishedAt)
  const draft = await publish(cms)
  assert.deepEqual(draft.published, current.published)
  assert.match(JSON.stringify((await snapshot('preview')).journalEntries), /Replacement draft.*Revised text/)
  assert.doesNotMatch(JSON.stringify(await getJournalEntry(slug)), /Replacement|Revised/)
  for (const headers of [{}, { RSC: '1', Cookie: 'preview=true' }]) {
    const res = await live(url + '?draft=true', headers)
    assert.equal(res.status, 200)
    assert.match(res.headers.get('cache-control'), /no-store/)
    const text = await res.text()
    assert.match(text, /Published text/)
    assert.doesNotMatch(text, /Revised text|Replacement draft/)
  }
  assert.match(await (await preview(url)).text(), /Revised text/)
  const replacement = await change({ _status: 'published' })
  assert.equal(replacement.publishedAt, released.publishedAt)
  assert.equal((await publish(cms)).published.error, null)
  assert.equal((await snapshot('published')).journalEntries[0].title, 'Replacement draft')

  assert.match(await (await live(url)).text(), /Revised text/)
  await change({ _status: 'draft' })
  assert.equal((await publish(cms)).published.error, null)
  assert.equal(await getJournalEntry(slug), null)
  assert.deepEqual((await snapshot('published')).journalEntries, [])
  assert.equal((await snapshot('preview')).journalEntries[0].title, 'Replacement draft')
  assert.equal((await live(url)).status, 404)
  assert.doesNotMatch(await (await live('/journal')).text(), /Replacement draft/)
  const republished = await change({ _status: 'published' })
  assert.equal(republished.publishedAt, released.publishedAt)
  const { docs: versions } = await cms.findVersions({ collection, overrideAccess: false, user: owner })
  const firstDraft = versions.find(({ version }) => version.title === 'First draft')
  assert.ok(firstDraft)
  const restored = await cms.restoreVersion({ collection, id: firstDraft.id, user: owner, overrideAccess: false })
  assert.equal(restored.publishedAt, released.publishedAt)
  assert.equal(await getJournalEntry(slug), null)
  assert.equal((await change({ _status: 'published' })).publishedAt, released.publishedAt)
  await cms.delete(target)
  await publish(cms)
  assert.equal((await preview(url)).status, 404)
  assert.deepEqual((await snapshot('preview')).journalEntries, [])
  assert.deepEqual((await snapshot('published')).journalEntries, [])
})
