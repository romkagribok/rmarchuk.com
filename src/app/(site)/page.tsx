import Link from 'next/link'
import { listProjects } from '@/projects'

export const dynamic = 'force-dynamic'

export default async function Home() {
  const [project] = await listProjects()
  return (
    <main>
      <div className="home">
        <div className="hello">
          <h1>Roman <em>Marchuk</em></h1>
          <p>Software engineer</p>
          {project && (
            <Link className="feature" href={`/projects/${project.slug}`} prefetch={false}>
              <strong>{project.title} ↗</strong>
              {project.slug === 'booksaver' && <span>Hotel and car rental price alerts</span>}
            </Link>
          )}
        </div>
        <Link className="forest-pin" href="/projects" prefetch={false}>
          <span>Projects →</span>
        </Link>
        <a className="follow" href="#foot" aria-label="Follow the path to the footer">↓</a>
      </div>
      <footer id="foot">
        <a className="cottage" href="/about#home-server" aria-label="Read about the home server" />
        <div>
          <h2>About <em>me</em></h2>
          <p>I’m Roman. I like building tools for everyday problems, from tracking the price of a trip to running this site on a spare Mac at home.</p>
        </div>
        <div className="foot-links">
          <Link href="/about">About</Link>
          <a href="https://github.com/romkagribok">GitHub ↗</a>
          <a href="#top">Back to the valley ↑</a>
        </div>
      </footer>
    </main>
  )
}
