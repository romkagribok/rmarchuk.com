import Link from 'next/link'

export const metadata = { title: 'About' }

export default function About() {
  return (
    <main className="page notes">
      <h1>About <em>me</em></h1>
      <p>I’m Roman Marchuk, a software engineer with a soft spot for fantasy landscapes and tools that save me a little time.</p>
      <p>These pages are where I’ll share what I build and the decisions that go into it.</p>
      <div className="links">
        <Link href="/projects">Explore projects →</Link>
        <a href="https://github.com/romkagribok">GitHub ↗</a>
      </div>
      <section id="home-server">
        <small>Coming soon</small>
        <h2>Home server tour</h2>
        <p>The cottage at the end of the path stands for a spare MacBook. It’s the server behind rmarchuk.com.</p>
      </section>
    </main>
  )
}
