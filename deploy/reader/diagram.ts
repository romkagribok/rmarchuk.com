import { readDiagram } from '@/publishing/read'

export const dynamic = 'force-dynamic'

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const headers = new Headers({ 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' })
  try {
    const result = await readDiagram((await params).slug)
    if (!result) return new Response(null, { status: 404, headers })
    headers.set('Content-Type', result.mimeType)
    return new Response(new Uint8Array(result.data), { headers })
  } catch {
    return new Response(null, { status: 503, headers })
  }
}
