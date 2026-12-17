import { RichText } from '@payloadcms/richtext-lexical/react'
import { notFound } from 'next/navigation'
import { getJournalEntry } from '@/journal'
import { JournalArticle } from '../JournalBook'
import '../journal.css'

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
    <JournalArticle title={entry.title} publishedAt={entry.publishedAt}>
      {entry.body && <RichText data={entry.body} />}
    </JournalArticle>
  )
}
