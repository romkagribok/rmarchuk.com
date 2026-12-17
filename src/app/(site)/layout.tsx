import type { Metadata } from 'next'
import JournalMotion from './JournalMotion'
import Navigation from './Navigation'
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
        <Navigation />
        <Valley />
        <JournalMotion>{children}</JournalMotion>
      </body>
    </html>
  )
}
