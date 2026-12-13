import Link from 'next/link'

export default function Home() {
  return (
    <main className="home">
      <div>
        <h1>Roman <em>Marchuk</em></h1>
        <p>Software engineer</p>
        <Link className="arrow" href="/projects" prefetch={false}>Explore projects <span aria-hidden>→</span></Link>
      </div>
    </main>
  )
}
