'use client'

import Link from 'next/link'
import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { clearMenuJourney, prepareMenuJourney } from './valley/menuJourney'

const pages = [
  { href: '/projects', label: 'Projects' },
  { href: '/experience', label: 'Experience' },
  { href: '/journal', label: 'Journal' },
]

export default function Navigation() {
  const path = usePathname()
  const current = '/' + path.split('/')[1]
  useEffect(() => {
    clearMenuJourney()
    window.addEventListener('popstate', clearMenuJourney)
    return () => window.removeEventListener('popstate', clearMenuJourney)
  }, [path])

  // Both links return through the same landscape. The valley handles the
  // fragment after its return animation instead of jumping there on mount.
  const returnHome = () => prepareMenuJourney(path, '/')

  return (
    <header id="top">
      <Link aria-label="Roman Marchuk home" className="mark" href="/" onNavigate={returnHome}>rm.</Link>
      <nav aria-label="Main">
        {pages.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            aria-current={current === href ? 'page' : undefined}
            prefetch={false}
            onNavigate={() => prepareMenuJourney(path, href)}
          >
            {label}
          </Link>
        ))}
        {current === '/' ? (
          <a href="#about">About me</a>
        ) : (
          <Link href="/#about" onNavigate={returnHome} prefetch={false} scroll={false}>About me</Link>
        )}
      </nav>
    </header>
  )
}
