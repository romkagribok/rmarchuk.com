import Link from 'next/link'
import Oak from './tree/Oak'
import TrailFox from './TrailFox'
import './projects.css'

type Summary = { slug: string; title: string; description: string }

// These lead to site notes until there are three published projects.
// Never seed placeholder documents or use a CMS project's URL for them.
const notes = [
  { href: '/about#home-server', title: 'Home server', detail: null },
  { href: '/journal#valley', title: 'This website', detail: null },
  { href: '/experience', title: 'Experience', detail: null },
]

export default function ProjectIndex({ projects }: { projects: Summary[] }) {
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
                  <strong>
                    {title}
                    {!detail && <small>Coming soon</small>}
                  </strong>
                  {detail && <span>{detail}</span>}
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
          <p>Coming soon</p>
        )}
        <Link href="/" className="back">
          ← Back to the valley
        </Link>
      </div>
    </main>
  )
}
