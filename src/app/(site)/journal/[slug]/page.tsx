import { RichText } from '@payloadcms/richtext-lexical/react'
import { notFound } from 'next/navigation'
import { getJournalEntry } from '@/journal'
import Link from 'next/link'

export const dynamic = 'force-dynamic'
type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props) {
  const entry = await getJournalEntry((await params).slug)
  if (!entry) notFound()
  return { title: entry.title }
}

export default async function Entry({ params }: Props) {
  const entry = await getJournalEntry((await params).slug)
  if (!entry) notFound()
  return (
    <main className="page notes">
      <Link href="/journal">← Contents</Link>
      <article>
        <h1>{entry.title}</h1>
        {entry.body && <RichText data={entry.body} />}
      </article>
    </main>
  )
}
