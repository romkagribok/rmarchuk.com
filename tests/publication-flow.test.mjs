// Run on Node 24 after npm run build:reader, using a local PostgreSQL 17 admin URL.
// This process uses a unique database and temporary directories for both readers.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import test from 'node:test'
import sharp from 'sharp'
import { importProjects } from '../scripts/import-projects.ts'
import { publish } from '../src/publishing/publish.ts'
import { isolatedEditor } from './publishing.mjs'
import { runReader } from './run-reader.mjs'

test('real editor, importer, publisher and two readers follow the same project lifecycle', { timeout: 90000 }, async t => {
  const cms = await isolatedEditor(t)
  const created = await importProjects(cms, false)
  assert.equal(created.action, 'created')
  const versionCount = async () => (await cms.findVersions({ collection: 'projects' })).totalDocs
  const versions = await versionCount()
  assert.deepEqual(await importProjects(cms, false), { ...created, action: 'unchanged' })
  assert.equal(await versionCount(), versions)
  assert.equal((await cms.count({ collection: 'diagrams' })).totalDocs, 1)

  // Exercise the deployed worker entrypoint and the owner's status file.
  execFileSync(process.execPath, ['--import', 'tsx', 'scripts/publisher.ts', '--once'], { stdio: 'inherit' })
  const status = JSON.parse(await readFile(join(process.env.STATUS_DIRECTORY, 'status.json'), 'utf8'))
  const live = await runReader(t, process.env.PUBLISHED_ROOT, 'published')
  const staging = await runReader(t, process.env.PREVIEW_ROOT, 'preview')
  const path = '/projects/booksaver'
  const article = async reader => (await reader(path)).text()
  const images = async (reader, buffer) => {
    for (const suffix of ['/diagram.png', '/diagram']) {
      const response = await reader(path + suffix)
      assert.equal(response.status, 200)
      assert.deepEqual(Buffer.from(await response.arrayBuffer()), buffer)
    }
  }
  assert.equal((await (await live('/health')).json()).revision, status.published.revision)
  assert.equal((await (await staging('/health')).json()).revision, status.preview.revision)
  assert.match(await article(live), /BookSaver Agent/)
  assert.match(await article(live), /Engineering decisions<\/h2><small>Coming soon/)
  const original = await readFile('docs/projects/booksaver/booksaver-architecture.png')
  await images(live, original)
  await images(staging, original)

  const bytes = await sharp({ create: { width: 16, height: 10, channels: 3, background: 'blue' } }).png().toBuffer()
  const diagram = await cms.create({
    collection: 'diagrams', data: { alt: 'New diagram' },
    file: { data: bytes, name: 'replacement.png', mimetype: 'image/png', size: bytes.length },
  })
  const target = { collection: 'projects', id: created.projectID }
  const changed = { title: 'Updated BookSaver', diagram: diagram.id }
  await cms.update({ ...target, draft: true, data: { ...changed, _status: 'draft' } })
  const draft = await publish(cms)
  assert.deepEqual(draft.published, status.published)
  assert.equal(draft.preview.error, null)
  assert.equal(draft.preview.skipped, 0)
  assert.match(await article(staging), /Updated BookSaver/)
  assert.doesNotMatch(await article(live), /Updated BookSaver|New diagram/)
  await images(live, original)
  await images(staging, bytes)

  await cms.update({ ...target, draft: false, data: { ...changed, _status: 'published' } })
  const released = await publish(cms)
  assert.equal(released.published.error, null)
  assert.notEqual(released.published.revision, status.published.revision)
  assert.match(await article(live), /Updated BookSaver/)
  await images(live, bytes)
  await cms.update({ ...target, draft: false, data: { _status: 'draft' } })
  const withdrawn = await publish(cms)
  assert.equal(withdrawn.published.error, null)
  assert.doesNotMatch(await (await live('/projects')).text(), /Updated BookSaver/)
  for (const suffix of ['', '/diagram', '/diagram.png']) {
    assert.equal((await live(path + suffix)).status, 404)
  }
  assert.match(await article(staging), /Updated BookSaver/)
  await images(staging, bytes)
})
