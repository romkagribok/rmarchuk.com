import { mkdir, rename, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'
import { getPayload } from 'payload'
import config from '../src/payload.config'
import { publish } from '../src/publishing/publish'

const directory = process.env.STATUS_DIRECTORY
if (!directory) throw new Error('Set STATUS_DIRECTORY')
await mkdir(directory, { recursive: true })
const cms = await getPayload({ config })
const once = process.argv.includes('--once')
const controller = new AbortController()
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => controller.abort())

try {
  let last = ''
  do {
    const result = await publish(cms)
    const encoded = JSON.stringify(result)
    // A heartbeat distinguishes an idle publisher from an offline one.
    const tmp = join(directory, 'status.tmp')
    await writeFile(tmp, JSON.stringify({ ...result, checked: Date.now() }))
    await rename(tmp, join(directory, 'status.json'))
    if (encoded !== last) console.log(encoded)
    last = encoded
    if (once) {
      if (result.preview.error || result.published.error) process.exitCode = 1
      break
    }
    await sleep(5000, undefined, { signal: controller.signal }).catch(() => {})
  } while (!controller.signal.aborted)
} finally {
  await cms.destroy()
  await cms.db.pool.end()
}
