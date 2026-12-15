import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { createServer } from 'node:net'

export async function runReader(t, root, view) {
  const socket = createServer()
  socket.listen(0, '127.0.0.1')
  await once(socket, 'listening')
  const { port } = socket.address()
  await new Promise(resolve => socket.close(resolve))
  const server = spawn(process.execPath, ['server.js'], {
    cwd: '.local/reader',
    env: {
      CONTENT_ROOT: root, CONTENT_VIEW: view, PORT: String(port), HOSTNAME: '127.0.0.1',
      NEXT_TELEMETRY_DISABLED: '1',
    },
    stdio: ['ignore', 'pipe', 'inherit'],
  })
  t.after(async () => {
    if (server.exitCode === null && !server.signalCode) {
      server.kill()
      await once(server, 'exit')
    }
  })
  for await (const chunk of server.stdout.iterator({ destroyOnReturn: false })) {
    if (chunk.toString().includes('Ready in')) {
      server.stdout.resume()
      return (path, headers) => fetch('http://127.0.0.1:' + port + path, { headers })
    }
  }
  assert.fail('Reader failed to start')
}
