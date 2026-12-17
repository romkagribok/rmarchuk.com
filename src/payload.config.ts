import path from 'node:path'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor, LinkFeature } from '@payloadcms/richtext-lexical'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { owner } from './collections/access'
import { diagrams } from './collections/diagrams'
import { journalEntries } from './collections/journal-entries'
import { projects } from './collections/projects'

const { DATABASE_URL, PAYLOAD_SECRET } = process.env
if (!DATABASE_URL || !PAYLOAD_SECRET) throw new Error('Set DATABASE_URL and PAYLOAD_SECRET before starting.')

export default buildConfig({
  secret: PAYLOAD_SECRET,
  serverURL: process.env.EDITOR_ORIGIN,
  admin: {
    user: 'users',
    importMap: { baseDir: path.resolve('src') },
    components: { afterNavLinks: ['/components/PublicationStatus#PublicationStatus'] },
  },
  db: postgresAdapter({
    pool: { connectionString: DATABASE_URL },
    migrationDir: path.resolve('src/migrations'),
    push: false,
  }),
  typescript: { outputFile: path.resolve('src/payload-types.ts') },
  graphQL: { disable: true },
  editor: lexicalEditor({
    features: ({ defaultFeatures }) => [
      ...defaultFeatures.filter(({ key }) => !['link', 'upload', 'relationship'].includes(key)),
      LinkFeature({ enabledCollections: [] }),
    ],
  }),
  sharp,
  collections: [
    {
      slug: 'users',
      auth: process.env.EDITOR_ORIGIN ? { cookies: { secure: true, sameSite: 'Strict' } } : true,
      admin: { useAsTitle: 'email' },
      // Payload's first-user setup is the sole registration path on a fresh local database.
      access: { create: () => false, read: owner, update: owner, delete: () => false },
      fields: [],
    },
    diagrams,
    projects,
    journalEntries,
  ],
})
