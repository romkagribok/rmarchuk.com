import assert from 'node:assert/strict'
import { spawn, execFileSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { once } from 'node:events'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import pg from 'pg'
import { verifyPublishing } from './publishing.mjs'

test('owner publishing, private drafts, diagrams and public pages', async (t) => {
  const url = new URL(process.env.DATABASE_URL)
  assert.equal(url.hostname, '127.0.0.1', 'Use a local PostgreSQL instance for this test')
  const admin = new pg.Client({ connectionString: url.href })
  await admin.connect()
  const database = 'test_' + randomBytes(8).toString('hex')
  const directory = await mkdtemp(path.join(tmpdir(), 'portfolio-test-'))
  let server
  let created = false

  async function stop() {
    if (server && server.exitCode === null && !server.signalCode) {
      server.kill()
      await once(server, 'exit')
    }
  }

  t.after(async () => {
    await stop()
    try {
      if (created) await admin.query('DROP DATABASE ' + database)
    } finally {
      await admin.end()
      await rm(directory, { recursive: true })
    }
  })

  await admin.query('CREATE DATABASE ' + database)
  created = true
  url.pathname = '/' + database
  const env = {
    ...process.env,
    DATABASE_URL: url.href,
    PAYLOAD_SECRET: randomBytes(32).toString('hex'),
    DIAGRAM_DIRECTORY: directory,
    STATUS_DIRECTORY: directory,
    PREVIEW_URL: 'https://staging.example.test/projects',
    PUBLIC_READER_LIVE: 'false',
  }
  execFileSync('npm', ['run', 'payload', '--', 'migrate'], { env, stdio: 'inherit' })
  const port = '3291'
  const base = 'http://127.0.0.1:' + port

  async function start() {
    server = spawn(process.execPath, [
      'node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', port,
    ], { env, stdio: ['ignore', 'pipe', 'inherit'] })
    for await (const chunk of server.stdout.iterator({ destroyOnReturn: false })) {
      if (chunk.toString().includes('Ready in')) {
        server.stdout.resume()
        assert.ok((await fetch(base + '/projects')).ok)
        return
      }
    }
    throw new Error('Test server failed to start')
  }

  await writeFile(path.join(directory, 'status.json'), JSON.stringify({
    checked: Date.now() - 60_000,
    preview: { revision: 'before', skipped: 1, error: null },
    published: { revision: 'last-good', skipped: 0, error: 'Refresh failed' },
  }))
  await start()
  await verifyPublishing(base, async () => {
    await stop()
    await start()
  })
})
