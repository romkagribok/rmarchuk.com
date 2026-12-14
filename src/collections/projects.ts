import type { CollectionConfig } from 'payload'
import { owner } from './access'

function httpsURL(value?: string | null) {
  if (!value) return true
  if (URL.canParse(value)) {
    const url = new URL(value)
    if (url.protocol === 'https:' && !url.username && !url.password) return true
  }
  return 'Enter a complete HTTPS URL.'
}

export const projects: CollectionConfig = {
  slug: 'projects',
  admin: { useAsTitle: 'title', defaultColumns: ['title', '_status', 'updatedAt'] },
  access: {
    create: owner, update: owner, delete: owner, read: owner, readVersions: owner,
  },
  versions: { drafts: true },
  fields: [
    { name: 'title', type: 'text', required: true, maxLength: 120 },
    {
      name: 'slug', type: 'text', required: true, unique: true,
      admin: { description: 'The URL after /projects/ (for example, booksaver).' },
      validate: (value: string | null | undefined) =>
        /^[a-z0-9]+(-[a-z0-9]+)*$/.test(value ?? '') || 'Use lowercase letters, numbers and hyphens.',
    },
    { name: 'description', type: 'textarea', required: true },
    { name: 'diagram', label: 'Architecture diagram', type: 'upload', relationTo: 'diagrams', required: true },
    { name: 'engineeringDecisions', type: 'richText', required: true },
    {
      name: 'demoType', type: 'select', required: true, defaultValue: 'none',
      options: [
        { label: 'No demo', value: 'none' },
        { label: 'Recording', value: 'video' },
        { label: 'Hosted application', value: 'app' },
      ],
    },
    {
      name: 'demoURL', label: 'Demo URL', type: 'text', required: true,
      admin: {
        condition: (_, data) => data.demoType === 'video' || data.demoType === 'app',
        description: 'A direct MP4 or WebM plays here. Other URLs open the recording or application.',
      },
      validate: (value: string | null | undefined) => value ? httpsURL(value) : 'Provide a demo URL.',
    },
    { name: 'repositoryURL', label: 'Repository URL', type: 'text', validate: httpsURL },
  ],
}
