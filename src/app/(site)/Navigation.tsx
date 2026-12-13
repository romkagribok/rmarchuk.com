'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const pages = ['Projects', 'Experience', 'Journal', 'About']

export default function Navigation() {
  const current = usePathname().split('/')[1]
  return (
    <header id="top">
      <Link aria-label="Roman Marchuk home" className="mark" href="/">rm.</Link>
      <nav aria-label="Main">
        {pages.map(label => {
          const slug = label.toLowerCase()
          return (
            <Link key={slug} href={'/' + slug} aria-current={current === slug ? 'page' : undefined} prefetch={false}>
              {label}
            </Link>
          )
        })}
      </nav>
    </header>
  )
}
