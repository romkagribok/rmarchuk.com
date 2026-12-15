import Link from 'next/link'

export default function Home() {
  return (
    <main>
      <div className="home">
        <div className="hello">
          <h1>Roman <em>Marchuk</em></h1>
          <p>Software engineer</p>
        </div>
        <Link className="landmark forest-pin" href="/projects">
          <span>Projects</span>
        </Link>
        <Link className="landmark peak-pin" href="/experience">
          <span>Experience</span>
        </Link>
        <Link className="landmark journal-pin" href="/journal">
          <span>Journal</span>
        </Link>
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
