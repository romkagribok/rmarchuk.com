import { listProjects } from '@/projects'
import ProjectIndex from './ProjectIndex'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Projects' }

export default async function Projects() {
  return <ProjectIndex projects={await listProjects()} />
}
