import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { booksaver } from '../deploy/public/projects/booksaver.ts'
import { importProjects } from '../scripts/import-projects.ts'

// Use a real upload directory and restrict the fake CMS to read/create operations.
async function editor(t) {
  const staticDir = await mkdtemp(join(tmpdir(), 'booksaver-import-'))
  t.after(() => rm(staticDir, { recursive: true, force: true }))
  const diagrams = []
  const projects = []
  return {
    collections: { diagrams: { config: { upload: { staticDir } } } },
    projects, diagrams,
    async find({ collection, draft, where }) {
      if (collection === 'diagrams') return { docs: diagrams }
      if (draft) return { totalDocs: projects.length }
      const docs = projects.filter(p => p.slug === where.slug.equals)
      return { docs: docs.map(p => ({ ...p, diagram: diagrams.find(d => d.id === p.diagram) })) }
    },
    async create({ collection, data, file }) {
      if (collection === 'diagrams') {
        await writeFile(join(staticDir, file.name), file.data, { flag: 'wx' })
        const uploaded = { ...data, id: 17, filename: file.name }
        diagrams.push(uploaded)
        return uploaded
      }
      assert.equal(collection, 'projects')
      const project = { ...structuredClone(data), id: 5 }
      projects.push(project)
      return project
    },
  }
}

test('dry run, import and replay preserve the approved snapshot and pending article', async t => {
  const cms = await editor(t)
  const plan = await importProjects(cms, true)
  assert.equal(plan.action, 'would-create')
  assert.equal(cms.projects.length + cms.diagrams.length, 0)
  const created = await importProjects(cms, false)
  assert.deepEqual(created, { ...plan, action: 'created', projectID: 5, diagramID: 17 })
  assert.deepEqual(await importProjects(cms, false), { ...created, action: 'unchanged' })
  assert.equal(cms.projects.length, 1)
  assert.equal(cms.diagrams.length, 1)
  const [project] = cms.projects
  const [diagram] = cms.diagrams
  assert.equal(project.description, booksaver.description)
  assert.equal(project._status, 'published')
  assert.equal(project.demoType, 'none')
  assert.equal(project.diagram, diagram.id)
  assert.equal(project.engineeringDecisions.root.children.length, 3)
  assert.ok(project.engineeringDecisions.root.children.every(node =>
    node.type === 'paragraph' && node.children.length === 0))
  const uploaded = join(cms.collections.diagrams.config.upload.staticDir, diagram.filename)
  assert.deepEqual(await readFile(uploaded), await readFile('docs/projects/booksaver/booksaver-architecture.png'))
  await writeFile(uploaded, 'corrupted')
  await assert.rejects(importProjects(cms, false), /differs/)
})

test('resume after an interrupted import reuses the verified upload', async t => {
  const cms = await editor(t)
  const create = cms.create
  cms.create = async options => {
    if (options.collection === 'projects') throw new Error('interrupted')
    return create(options)
  }
  await assert.rejects(importProjects(cms, false), /interrupted/)
  cms.create = create
  assert.equal((await importProjects(cms, true)).diagramID, 17)
  assert.equal((await importProjects(cms, false)).action, 'created')
  assert.equal(cms.diagrams.length, 1)
})

test('never overwrite an existing project or republish a draft or renamed project', async t => {
  const cms = await editor(t)
  await importProjects(cms, false)
  const original = cms.projects[0]
  for (const edit of [{ title: 'Edited' }, { _status: 'draft' }, { slug: 'renamed' }]) {
    cms.projects[0] = { ...original, ...edit }
    await assert.rejects(importProjects(cms, false), /Review/)
    assert.deepEqual(cms.projects, [{ ...original, ...edit }])
    assert.equal(cms.diagrams.length, 1)
  }
})
