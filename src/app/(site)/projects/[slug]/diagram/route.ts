import { readFile } from 'node:fs/promises'
import { basename, join } from 'node:path'
import { diagramDirectory } from '@/collections/diagrams'
import { getProject } from '@/projects'

export const dynamic = 'force-dynamic'

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const project = await getProject((await params).slug)
  const diagram = project?.diagram
  const missing = () => new Response(null, { status: 404, headers: { 'Cache-Control': 'no-store' } })
  if (!diagram || typeof diagram === 'number') return missing()
  const { filename, mimeType } = diagram
  if (!filename || basename(filename) !== filename || !mimeType || !/^image\/(png|webp|jpeg)$/.test(mimeType)) {
    return missing()
  }

  try {
    const bytes = await readFile(join(diagramDirectory, filename))
    return new Response(new Uint8Array(bytes), {
      headers: { 'Content-Type': mimeType, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
    })
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return missing()
    throw error
  }
}
