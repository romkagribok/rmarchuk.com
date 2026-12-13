import Link from 'next/link'
import { listProjects } from '@/projects'
import Oak from './tree/Oak'
import TrailFox from './TrailFox'
import './projects.css'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Projects' }

// These lead to site notes until there are three published projects.
// Never seed placeholder documents or use a CMS project's URL for them.
const notes = [
  { href: '/about#home-server', title: 'Home server', detail: 'Preview · Self-hosting' },
  { href: '/journal#valley', title: 'This website', detail: 'Preview · Illustration' },
  { href: '/experience', title: 'Experience', detail: 'Preview · Background' },
]

export default async function Projects() {
  const projects = await listProjects()
  const featured = projects.slice(0, 3).map(({ slug, title }) => ({
    title,
    href: '/projects/' + slug,
    detail: slug === 'booksaver' ? 'Travel price alerts' : 'View project',
  }))
  const markers = [...featured, ...notes.slice(0, 3 - featured.length)]
  return (
    <main className="grove">
      <div className="walk">
        <div className="clearing">
          <Oak />
          <div className="trail" aria-hidden="true">
            <TrailFox />
          </div>
          <h1>Projects</h1>
          <ul className="plantings">
            {markers.map(({ title, href, detail }) => (
              <li key={href}>
                <Link prefetch={false} href={href}>
                  <strong>{title}</strong>
                  <span>{detail}</span>
                </Link>
              </li>
            ))}
          </ul>
          <a className="to-list" href="#projects-index">
            Project index ↓
          </a>
        </div>
      </div>
      <div id="projects-index" className="page">
        <h2>Project index</h2>
        {projects.length ? (
          <ul className="index">
            {projects.map(({ id, slug, title, description }) => (
              <li key={id}>
                <Link href={`/projects/${slug}`} prefetch={false}>
                  <h3>
                    {title} <span aria-hidden>↗</span>
                  </h3>
                  <p>{description}</p>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p>I’m preparing the first project write-up.</p>
        )}
        <Link href="/" className="back">
          ← Back to the valley
        </Link>
      </div>
    </main>
  )
}
