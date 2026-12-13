import config from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'

// Only these server-side queries bypass the owner-only collection permissions.
// Always select the published row, never the latest saved draft.
const published = {
  collection: 'projects',
  overrideAccess: true,
  draft: false,
  where: { _status: { equals: 'published' } },
} as const

export async function listProjects() {
  const cms = await getPayload({ config })
  const { docs } = await cms.find({
    ...published,
    select: { slug: true, title: true, description: true },
    depth: 0,
    pagination: false,
    sort: '-createdAt',
  })
  return docs
}

export const getProject = cache(async (slug: string) => {
  const cms = await getPayload({ config })
  const { docs } = await cms.find({
    ...published,
    where: { ...published.where, slug: { equals: slug } },
    depth: 1,
    limit: 1,
  })
  return docs[0] ?? null
})
