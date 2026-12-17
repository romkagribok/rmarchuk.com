import Link from 'next/link'
import SocialLinks from '../SocialLinks'
import Oak from './tree/Oak'
import TrailFox from './TrailFox'
import './projects.css'

type Summary = { slug: string; title: string; description: string }

export default function ProjectIndex({ projects }: { projects: Summary[] }) {
  const featured = projects.slice(0, 3).map(({ slug, title }) => ({
    title,
    href: '/projects/' + slug,
    detail: slug === 'booksaver' ? 'Travel price alerts' : 'View project',
  }))
  return (
    <main className="grove">
      <div className="walk">
        <div className="clearing">
          <Oak />
          <div className="trail" aria-hidden="true">
            <TrailFox />
          </div>
          <h1>Projects</h1>
          {featured.length > 0 && (
            <ul className="plantings">
              {featured.map(({ title, href, detail }) => (
                <li key={href}>
                  <Link prefetch={false} href={href}>
                    <strong>{title}</strong>
                    <span>{detail}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <a className="to-list" href="#projects-index">
            Project index ↓
          </a>
        </div>
      </div>
      <div id="projects-index" className="page">
        <h2>Project index</h2>
        {projects.length ? (
          <ul className="index">
            {projects.map(({ slug, title, description }) => (
              <li key={slug}>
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
          <p>No published projects yet.</p>
        )}
      </div>
      <SocialLinks />
    </main>
  )
}
