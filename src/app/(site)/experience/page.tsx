import type { CSSProperties } from 'react'
import Link from 'next/link'
import Summit, { Sun } from './Summit'

export const metadata = { title: 'Experience' }

// Local layout samples only. Each stop defines a bend in the SVG trail.
const stops = [
  { x: 759, y: 308, dates: '2024 — Present', title: 'Software Engineer', place: 'Example Studio' },
  { x: 640, y: 416, dates: '2022 — 2024', title: 'Product Engineer', place: 'Example Labs' },
  { x: 820, y: 524, dates: '2020 — 2022', title: 'Web Developer', place: 'Example Works' },
]

export default function Experience() {
  return (
    <main className="experience">
      <div className="ascent">
        <div className="summit-heading">
          <h1>Experience</h1>
          <p>Sample timeline</p>
        </div>
        <Sun />
        <Summit stops={stops} />
        <ol className="trail-stops">
          {stops.map(({ x, y, dates, title, place }) => (
            <li key={dates} style={{ '--x': x / 1440, top: (y / 900) * 100 + '%' } as CSSProperties}>
              <div>
                <p>{dates}</p>
                <h2>{title}</h2>
                <p>{place}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
      <footer>
        <h2>Roman <em>Marchuk</em></h2>
        <div className="foot-links">
          <Link href="/about">About</Link>
          <a href="https://github.com/romkagribok">GitHub ↗</a>
          <Link href="/">Back to the valley ↑</Link>
        </div>
      </footer>
    </main>
  )
}
