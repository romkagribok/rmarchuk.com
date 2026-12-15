import { currentSnapshot } from '@/publishing/read'

export const dynamic = 'force-dynamic'

export async function GET() {
  const headers = { 'Cache-Control': 'no-store' }
  try {
    const { snapshot: { view, revision, version } } = await currentSnapshot()
    return Response.json({ view, revision, format: version }, { headers })
  } catch {
    return Response.json({ error: 'Content unavailable' }, { status: 503, headers })
  }
}
