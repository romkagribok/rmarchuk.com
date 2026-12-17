import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import pg from 'pg'
import sharp from 'sharp'

export async function verifyPublishing(base, restart) {
  let token
  async function request(path, { method = 'GET', body, anonymous = false } = {}) {
    const headers = {}
    if (!anonymous && token) headers.Authorization = 'JWT ' + token
    if (body && !(body instanceof FormData)) {
      headers['Content-Type'] = 'application/json'
      body = JSON.stringify(body)
    }
    return fetch(base + path, { headers, method, body })
  }

  async function write(path, body, method = 'POST') {
    const response = await request(path, { method, body })
    const result = await response.json()
    assert.ok(response.ok, path + ' ' + response.status + ' ' + JSON.stringify(result.errors))
    return result
  }

  async function page(path, status = 200) {
    const response = await request(path, { anonymous: true })
    assert.equal(response.status, status, path)
    return response.text()
  }

  async function upload(color) {
    const bytes = await sharp({ create: { width: 640, height: 360, channels: 3, background: color } }).png().toBuffer()
    const data = new FormData()
    data.set('file', new Blob([bytes], { type: 'image/png' }), color + '.png')
    data.set('_payload', JSON.stringify({ alt: color + ' architecture' }))
    const { doc } = await write('/api/diagrams', data)
    await page('/api/diagrams/file/' + doc.filename, 403)
    return { id: doc.id, bytes }
  }

  for (const route of ['/', '/experience', '/journal']) {
    assert.match(await page(route), /<h1/)
  }
  const credentials = { email: 'owner@example.test', password: randomBytes(24).toString('hex') }
  await write('/api/users/first-register', credentials)
  const login = await write('/api/users/login', credentials)
  token = login.token
  assert.ok(token)
  await page('/api/publication-status', 403)
  const response = await request('/api/publication-status')
  assert.equal(response.status, 200)
  assert.match(response.headers.get('cache-control'), /no-store/)
  const report = await response.json()
  assert.equal(report.stale, true)
  assert.equal(report.live, false)
  assert.equal(report.published.revision, 'last-good')
  assert.equal(report.previewURL, 'https://staging.example.test/projects')
  for (const path of ['/api/users', '/api/users/first-register', '/api/projects', '/api/diagrams', '/api/journal-entries']) {
    const response = await request(path, { anonymous: true, method: 'POST', body: credentials })
    assert.equal(response.status, 403, path)
  }
  await page('/api/projects?draft=true', 403)
  await page('/api/journal-entries?draft=true', 403)
  const slug = 'example-project'
  const url = '/projects/' + slug
  const { doc } = await write('/api/projects?draft=true', { title: 'First draft', slug, _status: 'draft' })
  const api = '/api/projects/' + doc.id
  const publish = (data) => write(api, { ...data, _status: 'published' }, 'PATCH')
  const save = (data) => write(api + '?draft=true', { ...data, _status: 'draft' }, 'PATCH')
  async function invalid(data) {
    const response = await request(api, { method: 'PATCH', body: { ...data, _status: 'published' } })
    assert.equal(response.status, 400, 'invalid project should fail validation')
  }
  const denied = await request(api, { anonymous: true, method: 'PATCH', body: { title: 'Unwanted edit' } })
  assert.equal(denied.status, 403)
  await page(api + '?draft=true', 403)
  await page(url, 404)
  await page(url + '/diagram', 404)
  // Decorative lanterns should never create pretend projects or dead links.
  const empty = await page('/projects')
  assert.doesNotMatch(empty, /First draft/)
  assert.doesNotMatch(empty.split('id="projects-index"')[0], /Coming soon|href="\/projects\//)

  const first = await upload('teal')
  const second = await upload('gold')
  const node = { version: 1, direction: 'ltr', format: '', indent: 0 }
  const article = {
    root: { ...node, type: 'root', children: [
      { ...node, type: 'paragraph', children: [
        { type: 'text', version: 1, text: 'A design tradeoff', format: 0, detail: 0, mode: 'normal', style: '' },
      ] },
    ] },
  }
  const project = {
    title: 'Example project', slug, description: 'A small test.', diagram: first.id,
    engineeringDecisions: article, demoType: 'none',
  }
  await invalid({ ...project, slug: 'bad slug' })
  await invalid({ ...project, diagram: null })
  await invalid({ ...project, description: '' })
  await invalid({ ...project, engineeringDecisions: null })
  await invalid({ ...project, engineeringDecisions: { root: { ...article.root, children: [] } } })
  await invalid({ ...project, demoType: 'app', demoURL: 'javascript:alert(1)' })
  await invalid({ ...project, demoType: 'video', demoURL: '' })
  await invalid({ ...project, repositoryURL: 'javascript:alert(1)' })
  const incompatible = structuredClone(article)
  const paragraph = incompatible.root.children[0]
  paragraph.children = [{ ...node, type: 'link', children: paragraph.children,
    fields: { linkType: 'custom', url: 'http://example.test' } }]
  await save({ ...project, engineeringDecisions: incompatible })
  await invalid({ ...project, engineeringDecisions: incompatible })
  await publish(project)
  await restart()
  const single = await page('/projects')
  assert.match(single, /Example project/)
  const planting = single.split('id="projects-index"')[0]
  assert.doesNotMatch(planting, /Coming soon|Reset view/)
  assert.equal(planting.match(/href="\/projects\//g)?.length, 1)
  const home = await page('/')
  assert.doesNotMatch(home, /Example project|class="follow"|class="feature"/)
  for (const label of ['Projects', 'Experience', 'Journal']) {
    assert.ok(home.includes('href="/' + label.toLowerCase() + '"><span>' + label + '</span>'))
  }
  assert.match(home, /id="about"/)
  assert.doesNotMatch(home, /Back to the valley|href="\/about"/)
  assert.doesNotMatch(await page('/experience'), /Example Studio|Example Labs|Example Works|Sample timeline/)
  for (const url of ['https://github.com/romkagribok', 'https://www.linkedin.com/in/rmarchuk/', 'https://x.com/romkagribok']) {
    assert.ok(home.includes('href="' + url + '"'), url)
  }
  const detail = await page(url)
  assert.match(detail, /A design tradeoff/)
  assert.match(detail, /teal architecture/)
  assert.doesNotMatch(detail, /<video|Open app|Watch recording|View source/)
  const image = async () => Buffer.from(await (await fetch(base + url + '/diagram')).arrayBuffer())
  assert.deepEqual(await image(), first.bytes)

  await save({ ...project, title: 'Private revision', diagram: second.id })
  assert.doesNotMatch(await page('/projects'), /Private revision/)
  assert.doesNotMatch(await page(url), /Private revision|gold architecture/)
  assert.deepEqual(await image(), first.bytes)

  await publish({
    ...project, title: 'New version', diagram: second.id, demoType: 'video',
    demoURL: 'https://example.test/video.mp4', repositoryURL: 'https://example.test/code',
  })
  assert.match(await page('/projects'), /New version/)
  const videoPage = await page(url)
  assert.match(videoPage, /<video[^>]*video.mp4/)
  assert.match(videoPage, /View source/)
  assert.deepEqual(await image(), second.bytes)
  await publish({ demoType: 'video', demoURL: 'https://example.test/watch' })
  assert.match(await page(url), /Watch recording/)
  await publish({ demoType: 'app', demoURL: 'https://example.test/app' })
  assert.match(await page(url), /Open app/)

  await publish({ demoType: 'none' })
  assert.doesNotMatch(await page(url), /<video|Open app|Watch recording/)
  await write(api, { _status: 'draft' }, 'PATCH')
  assert.doesNotMatch(await page('/projects'), /New version/)
  assert.doesNotMatch(await page('/'), /New version/)
  await page(url, 404)
  await page(url + '/diagram', 404)

  // The three foreground links are a shortcut. The full list remains in the HTML.
  for (let number = 1; number <= 4; number++) {
    await write('/api/projects', {
      ...project, title: 'Work ' + number, slug: 'work-' + number, _status: 'published',
    })
  }
  const overview = await page('/projects')
  const [foreground, index] = overview.split('id="projects-index"')
  assert.equal(foreground.match(/href="\/projects\/work-\d"/g)?.length, 3)
  assert.doesNotMatch(foreground, /Coming soon/)
  for (let number = 1; number <= 4; number++) {
    assert.ok(index.includes('href="/projects/work-' + number + '"'))
  }
}

export async function isolatedEditor(t) {
  const url = new URL(process.env.DATABASE_URL)
  assert.equal(url.hostname, '127.0.0.1', 'Use local PostgreSQL for this test')
  const db = new pg.Client({ connectionString: url.href })
  const database = 'test_' + randomBytes(10).toString('hex')
  const dir = await mkdtemp(join(tmpdir(), 'portfolio-flow-'))
  let created = false
  let cms
  t.after(async () => {
    try {
      await cms?.destroy()
      await cms?.db.pool.end()
      if (created) await db.query('DROP DATABASE ' + database)
    } finally {
      await db.end()
      await rm(dir, { recursive: true, force: true })
    }
  })
  await db.connect()
  await db.query('CREATE DATABASE ' + database)
  created = true
  url.pathname = '/' + database
  Object.assign(process.env, {
    NODE_ENV: 'production',
    DATABASE_URL: url.href,
    PAYLOAD_SECRET: randomBytes(32).toString('hex'),
    DIAGRAM_DIRECTORY: join(dir, 'diagrams'),
    PREVIEW_ROOT: join(dir, 'preview'),
    PUBLISHED_ROOT: join(dir, 'published'),
    STATUS_DIRECTORY: join(dir, 'status'),
  })
  await mkdir(process.env.DIAGRAM_DIRECTORY)
  execFileSync('npm', ['run', 'payload', '--', 'migrate'], { stdio: 'inherit' })
  // Load the Payload configuration only after replacing the source connection.
  const { getPayload } = await import('payload')
  const { default: config } = await import('../src/payload.config.ts')
  cms = await getPayload({ config })
  return cms
}
