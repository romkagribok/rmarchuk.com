import { JournalIndex } from './JournalBook'
import './journal.css'

export const metadata = { title: 'Journal' }

export default function Journal() {
  return <JournalIndex entries={[]} />
}
