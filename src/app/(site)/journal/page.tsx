import Link from 'next/link'
import { listJournalEntries } from '@/journal'

export const metadata = { title: 'Journal' }
export const dynamic = 'force-dynamic'

export default async function Journal() {
  const entries = await listJournalEntries()
  return (
    <main className="page notes">
      <h1>Journal</h1>
      {entries.length ? (
        <ol className="index">
          {entries.map(({ slug, title }) => (
            <li key={slug}><Link href={`/journal/${slug}`}>{title}</Link></li>
          ))}
        </ol>
      ) : <p>No entries yet.</p>}
    </main>
  )
}
