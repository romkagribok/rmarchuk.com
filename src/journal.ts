import config from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'
import { journalEntry, journalSummary, validSlug } from './publishing/manifest'

const published = {
  collection: 'journal-entries',
  depth: 0,
  overrideAccess: true,
  draft: false,
  where: { _status: { equals: 'published' } },
} as const

export async function listJournalEntries() {
  const cms = await getPayload({ config })
  const { docs } = await cms.find({
    ...published,
    select: { slug: true, title: true, publishedAt: true },
    pagination: false,
    sort: ['-publishedAt', 'slug'],
  })
  return docs.map(doc => journalSummary({ ...doc, publishedAt: doc.publishedAt ?? null }))
}

export const getJournalEntry = cache(async (slug: string) => {
  if (!validSlug(slug)) return null
  const cms = await getPayload({ config })
  const { docs } = await cms.find({
    ...published,
    where: { ...published.where, slug: { equals: slug } },
    limit: 1,
  })
  const doc = docs[0]
  return doc ? journalEntry(doc, 'published') : null
})
