import Link from 'next/link'

export const metadata = { title: 'Experience' }

export default function Experience() {
  return (
    <main className="page notes">
      <small>Coming soon</small>
      <h1>Experience</h1>
      <p>I’m putting together a timeline of my work and studies.</p>
      <section>
        <h2>Selected work</h2>
        <p>Personal projects, their architecture and the engineering decisions behind them.</p>
        <Link href="/projects">Browse projects →</Link>
      </section>
    </main>
  )
}
