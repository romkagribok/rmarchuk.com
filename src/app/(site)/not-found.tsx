import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="page">
      <h1>Page not found</h1>
      <Link href="/projects">← All projects</Link>
    </main>
  )
}
