'use client'

import { usePathname } from 'next/navigation'
import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { menuDeparture } from './valley/menuJourney'

// Persist across routes so only in-site journeys open the cover or turn a leaf.
// A direct visit (including a reload) starts on the requested page.
export default function JournalMotion({ children }: { children: ReactNode }) {
  const path = usePathname()
  const previous = useRef(path)
  const room = useRef<HTMLDivElement>(null)
  const index = path === '/journal'
  const article = path.startsWith('/journal/')

  useLayoutEffect(() => {
    const from = previous.current
    previous.current = path
    if (!room.current || from === path) return
    const { dataset, style } = room.current
    style.removeProperty('--cover-delay')
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      delete dataset.motion
      return
    }
    if (index && menuDeparture(from, path)) {
      style.setProperty('--cover-delay', '1700ms')
      dataset.motion = 'open'
    } else if (index && from === '/') dataset.motion = 'open'
    else if (article && from === '/journal') dataset.motion = 'turn'
    else if (index && from.startsWith('/journal/')) dataset.motion = 'back'
    else delete dataset.motion
  }, [path, index, article])

  if (!index && !article) return children
  return (
    <div
      className="journal-room"
      ref={room}
      onAnimationEnd={event => {
        if (event.animationName === 'journal-open' || event.animationName === 'journal-turn') {
          delete event.currentTarget.dataset.motion
        }
      }}
      onFocusCapture={event => {
        if (event.currentTarget.dataset.motion === 'open') delete event.currentTarget.dataset.motion
      }}
    >
      {children}
    </div>
  )
}
