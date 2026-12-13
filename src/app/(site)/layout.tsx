import type { Metadata } from 'next'
import Link from 'next/link'
import Valley from './valley/Valley'
import './site.css'

export const metadata: Metadata = {
  title: { default: 'Roman Marchuk', template: '%s · Roman Marchuk' },
  description: 'Software projects and engineering notes by Roman Marchuk.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header>
          <Link aria-label="Roman Marchuk home" className="mark" href="/">rm.</Link>
          <nav aria-label="Main">
            <Link href="/">Home</Link>
            <Link href="/projects" prefetch={false}>Projects</Link>
          </nav>
        </header>
        <Valley />
        {children}
      </body>
    </html>
  )
}
