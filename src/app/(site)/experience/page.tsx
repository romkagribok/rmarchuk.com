import SocialLinks from '../SocialLinks'
import Summit, { Sun } from './Summit'

export const metadata = { title: 'Experience' }

// Each stop defines a bend in the SVG trail.
const stops = [
  { x: 759, y: 308 },
  { x: 640, y: 416 },
  { x: 820, y: 524 },
]

export default function Experience() {
  return (
    <main className="experience">
      <div className="ascent">
        <div className="summit-heading">
          <h1>Experience</h1>
        </div>
        <Sun />
        <Summit stops={stops} />
      </div>
      <footer>
        <h2>Roman <em>Marchuk</em></h2>
        <SocialLinks />
      </footer>
    </main>
  )
}
