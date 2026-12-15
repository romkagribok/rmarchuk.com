import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { getPayload } from 'payload'
import config from '@payload-config'

export async function GET(request: Request) {
  const directory = process.env.STATUS_DIRECTORY
  if (!directory) return new Response(null, { status: 404 })
  const cms = await getPayload({ config })
  const { user } = await cms.auth({ headers: request.headers })
  if (user?.collection !== 'users') return new Response(null, { status: 403 })
  const headers = { 'Cache-Control': 'private, no-store' }
  try {
    const status = JSON.parse(await readFile(join(directory, 'status.json'), 'utf8'))
    return Response.json({
      ...status, previewURL: process.env.PREVIEW_URL,
      live: process.env.PUBLIC_READER_LIVE === 'true',
      stale: Date.now() - status.checked > 30000,
    }, { headers })
  } catch {
    return new Response(null, { status: 503, headers })
  }
}
