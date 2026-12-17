import { listJournalEntries } from '@/journal'
import { JournalIndex } from './JournalBook'
import './journal.css'

export const metadata = { title: 'Journal' }
export const dynamic = 'force-dynamic'

export default async function Journal() {
  return <JournalIndex entries={await listJournalEntries()} />
}
