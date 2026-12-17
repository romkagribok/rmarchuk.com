import Link from 'next/link'

export const metadata = { title: 'About me', robots: { index: false } }

// Old bookmarks also work in the static export, without a server redirect.
export default function About() {
  return (
    <main className="page">
      <meta httpEquiv="refresh" content="0;url=/#about" />
      <Link href="/#about">About me</Link>
    </main>
  )
}
