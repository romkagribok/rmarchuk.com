import { sql, type PostgresAdapter } from '@payloadcms/db-postgres'
import { ValidationError, type CollectionConfig, type PayloadRequest } from 'payload'
import { publishedJournalBody, validSlug } from '../publishing/manifest'
import { owner } from './access'

async function savedPublicationDate(req: PayloadRequest, id: number) {
  // A request that read an unpublished version may be racing the first publish.
  // Read and lock the base row inside the same write transaction.
  const transactionID = await req.transactionID
  const sessions = req.payload.db.sessions as PostgresAdapter['sessions']
  const db = transactionID == null ? null : sessions?.[transactionID]?.db
  if (!db || !('execute' in db)) throw new Error('Journal updates require a PostgreSQL transaction')
  const { rows } = await db.execute<{ published_at: string | Date | null }>(sql`
    SELECT published_at FROM journal_entries WHERE id = ${id} FOR UPDATE
  `)
  const publishedAt = rows[0]?.published_at
  return publishedAt == null ? null : new Date(publishedAt).toISOString()
}

export const journalEntries: CollectionConfig = {
  slug: 'journal-entries',
  admin: { useAsTitle: 'title', defaultColumns: ['title', '_status', 'publishedAt', 'updatedAt'] },
  access: { create: owner, update: owner, delete: owner, read: owner, readVersions: owner },
  versions: { drafts: true },
  hooks: {
    beforeChange: [async ({ data, originalDoc, operation, req }) => {
      const previous = operation === 'update' ? originalDoc : undefined
      const status = data._status ?? previous?._status
      if (status === 'published') {
        try {
          publishedJournalBody(data.body === undefined ? previous?.body : data.body)
        } catch {
          throw new ValidationError({
            collection: 'journal-entries', req,
            errors: [{ path: 'body', message: 'Add readable text and use supported formatting and complete HTTPS links.' }],
          })
        }
      }
      const firstPublished = previous?.publishedAt ??
        (previous?.id != null ? await savedPublicationDate(req, previous.id) : null)
      data.publishedAt = firstPublished ?? (status === 'published' ? new Date().toISOString() : null)
      return data
    }],
  },
  fields: [
    {
      name: 'title', type: 'text', required: true, maxLength: 120,
      hooks: { beforeValidate: [({ value }) => typeof value === 'string' ? value.trim() : value] },
    },
    {
      name: 'slug', type: 'text', required: true, unique: true,
      admin: { description: 'The URL after /journal/.' },
      validate: (value?: string | null) => validSlug(value) || 'Use lowercase letters, numbers and hyphens.',
    },
    {
      name: 'publishedAt', type: 'date', label: 'First published',
      access: { create: () => false, update: () => false },
      admin: {
        readOnly: true,
        description: 'Set automatically on first publication.',
        date: { pickerAppearance: 'dayAndTime' },
      },
    },
    { name: 'body', type: 'richText', required: true },
  ],
}
