import path from 'node:path'
import type { CollectionConfig } from 'payload'
import { owner } from './access'

export const diagramDirectory = process.env.DIAGRAM_DIRECTORY ?? path.resolve('.local/diagrams')

export const diagrams: CollectionConfig = {
  slug: 'diagrams',
  admin: { useAsTitle: 'filename', description: 'Upload a new diagram for each revision.' },
  // Published versions must keep their original image while a new draft is in progress.
  access: { read: owner, create: owner, update: () => false, delete: () => false },
  upload: {
    staticDir: diagramDirectory,
    mimeTypes: ['image/png', 'image/jpeg', 'image/webp'],
    pasteURL: false,
  },
  fields: [{ name: 'alt', label: 'Diagram description', type: 'text', required: true }],
}
