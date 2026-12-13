import Link from 'next/link'

export const metadata = { title: 'Experience' }

export default function Experience() {
  return (
    <main className="page notes">
      <h1>Experience</h1>
      <p>A timeline of my work and studies is coming. In the meantime, you can explore the software I’ve been building.</p>
      <section>
        <h2>Selected work</h2>
        <p>Personal projects, their architecture and the engineering decisions behind them.</p>
        <Link href="/projects">Browse projects →</Link>
      </section>
    </main>
  )
}
