import Link from 'next/link'
import { listProjects } from '@/projects'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Projects' }

export default async function Projects() {
  const projects = await listProjects()
  return (
    <main className="page">
      <h1>Projects</h1>
      {projects.length ? (
        <ul className="index">
          {projects.map(({ id, slug, title, description }) => (
            <li key={id}>
              <Link href={`/projects/${slug}`} prefetch={false}>
                <h2>{title} <span aria-hidden>↗</span></h2>
                <p>{description}</p>
              </Link>
            </li>
          ))}
        </ul>
      ) : <p>I’m preparing the first project write-up.</p>}
    </main>
  )
}
