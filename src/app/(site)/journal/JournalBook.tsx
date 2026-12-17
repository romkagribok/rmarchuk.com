import Link from 'next/link'
import SocialLinks from '../SocialLinks'
import JournalReader from './JournalReader'
import { Candle, Ridge, Walnut } from './JournalArt'

type Entry = {
  title: string
  slug: string
  publishedAt: string | null
}

const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' })

function EntryDate({ date }: { date: string | null }) {
  return date && <time dateTime={date}>{dateFormat.format(new Date(date))}</time>
}

function Book({ frontispiece, children }: { frontispiece: React.ReactNode; children: React.ReactNode }) {
  return (
    <main className="journal-desk">
      <Walnut />
      <div className="journal-setting">
        <Candle />
        <div className="journal-book">
          <div className="journal-board journal-left">
            <div className="journal-paper">
              <div className="journal-title">
                {frontispiece}
                <Ridge />
              </div>
            </div>
          </div>
          <div className="journal-board journal-right">
            <div className="journal-paper">{children}</div>
          </div>
          <div className="journal-cover" aria-hidden="true">
            <span>Journal</span>
            <Ridge />
          </div>
          <div className="journal-leaf" aria-hidden="true" />
        </div>
      </div>
      <SocialLinks />
    </main>
  )
}

export function JournalIndex({ entries }: { entries: Entry[] }) {
  return (
    <Book frontispiece={<h1>Journal</h1>}>
      <div className="journal-contents">
        <h2>Contents</h2>
        {entries.length ? (
          <ol>
            {entries.map(({ title, slug, publishedAt }) => (
              <li key={slug}>
                <Link href={`/journal/${slug}`}>
                  {title}
                  <EntryDate date={publishedAt} />
                </Link>
              </li>
            ))}
          </ol>
        ) : (
          <p>No entries yet.</p>
        )}
      </div>
    </Book>
  )
}

export function JournalArticle({
  title,
  publishedAt,
  children,
}: Omit<Entry, 'slug'> & { children: React.ReactNode }) {
  return (
    <Book frontispiece={<Link href="/journal">← Contents</Link>}>
      <JournalReader key={title}>
        <EntryDate date={publishedAt} />
        <h1>{title}</h1>
        {children}
      </JournalReader>
    </Book>
  )
}
