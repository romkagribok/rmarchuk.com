'use client'

import { usePathname } from 'next/navigation'
import { useLayoutEffect, useRef } from 'react'
import { menuDeparture } from './menuJourney'
import { mountValley, warmValley } from './motion'
import './valley.css'

export default function Valley() {
  const frame = useRef<HTMLDivElement>(null)
  const path = usePathname()
  const home = path === '/'
  const grove = path === '/projects'
  const summit = path === '/experience'
  const journal = path === '/journal' || path.startsWith('/journal/')
  const dormant = grove || summit || journal

  // The route unmounts before the clouds close. Keep its last position so
  // leaving from the footer doesn't jump back to the top of the mountain.
  const mountain = useRef<{ page: HTMLElement; offset: number } | null>(null)
  useLayoutEffect(() => {
    if (!summit) return
    const page = document.querySelector<HTMLElement>('main.experience')
    if (!page) return
    const view = { page, offset: window.scrollY }
    mountain.current = view
    const rememberPosition = () => { view.offset = window.scrollY }
    window.addEventListener('scroll', rememberPosition, { passive: true })
    return () => window.removeEventListener('scroll', rememberPosition)
  }, [summit])

  const previous = useRef(path)
  useLayoutEffect(() => {
    const element = frame.current!
    const from = previous.current
    previous.current = path
    const entering = (grove || summit || path === '/journal') && from === '/'
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    // The shared layout survives Link navigation and history traversal.
    // Keep the outgoing engraving until the trees or clouds cover it.
    const view = reduce.matches ? undefined : menuDeparture(from, path)
    const about = home && window.location.hash === '#about'
    const returning = home && (!window.location.hash || (about && !!view))
    const descending = returning && from === '/experience'
    const leaving = descending || (returning && (from === '/projects' || from.startsWith('/projects/')))
    const snapshot = view?.page
    const crossing = !!snapshot && !home
    if (snapshot) element.dataset.journey = home ? 'journal-return' : 'menu'
    // Dormant valleys have no dimensions until the journey is visible.
    const unmount = crossing || !dormant
      ? mountValley(element, home || crossing, leaving || !!snapshot)
      : undefined
    const art = element.querySelector<HTMLElement>('.art')!
    const departure = element.querySelector('.departure')!
    function clearJourney() {
      element.removeAttribute('data-journey')
      departure.replaceChildren()
      delete art.dataset.from
      delete art.dataset.to
    }
    let finished = false
    function finish() {
      if (finished) return
      finished = true
      clearJourney()
      if (crossing) unmount?.()
      if (about && window.location.hash === '#about') {
        document.getElementById('about')?.scrollIntoView({ behavior: reduce.matches ? 'instant' : 'smooth' })
      }
    }
    const lastView = mountain.current
    if (!summit) mountain.current = null
    // Do not let smooth scrolling move the landing page under the return.
    if (descending || (about && view)) window.scrollTo({ top: 0, behavior: 'instant' })
    if ((!snapshot && !entering && !leaving) || reduce.matches) {
      finish()
      if (dormant && !reduce.matches) return warmValley(element)
      return unmount
    }

    // Capture before the outgoing page's passive effects dispose its renderer.
    if (snapshot) {
      const oak = snapshot.querySelector('canvas.oak')
      if (oak) {
        departure.dispatchEvent(new Event('freeze-oak'))
        const still = departure.querySelector('canvas')
        if (still) {
          still.className = 'oak'
          still.dataset.ready = ''
          oak.replaceWith(still)
        } else oak.remove()
      }
      departure.replaceChildren(snapshot)
      // Cloning a paged article resets its horizontal scroll position.
      const article = snapshot.querySelector('.journal-entry')
      if (article) article.scrollLeft = view.articleOffset
    }
    if (leaving && from === '/projects') departure.dispatchEvent(new Event('freeze-oak'))
    if (descending && lastView) {
      const copy = lastView.page.cloneNode(true) as HTMLElement
      copy.inert = true
      copy.style.transform = `translateY(-${lastView.offset}px)`
      departure.append(copy)
    }
    if (snapshot || journal) {
      // Measure in the outgoing engraving, including the last parallax offset.
      // The center of the buckle is at (54, 67.5) in the 108 × 156 traveler.
      if (!snapshot) element.dataset.journey = 'journal'
      const pack = element.querySelector('.traveler')!.getBoundingClientRect()
      const x = pack.left + pack.width / 2
      const y = pack.top + pack.height * 67.5 / 156
      element.style.setProperty('--pack-x', x + 'px')
      element.style.setProperty('--pack-y', y + 'px')
    } else if (summit) element.dataset.journey = 'ascent'
    else if (descending) element.dataset.journey = 'descent'
    else element.dataset.journey = entering ? 'in' : 'out'
    if (snapshot) {
      art.dataset.from = from.split('/')[1]
      if (crossing) art.dataset.to = path.slice(1)
      // Release the inert copy before the destination header fades in.
      departure.getAnimations()[0]?.addEventListener('finish', () => {
        snapshot.remove()
        snapshot.replaceChildren()
      }, { once: true })
    }
    const animation = art.getAnimations()[0]
    animation?.addEventListener('finish', finish)
    reduce.addEventListener('change', finish)
    const fallback = window.setTimeout(finish, crossing ? 2050 : 1700)
    return () => {
      animation?.removeEventListener('finish', finish)
      reduce.removeEventListener('change', finish)
      window.clearTimeout(fallback)
      clearJourney()
      unmount?.()
    }
  }, [path, home, dormant, grove, summit, journal])

  return (
    <div className={dormant ? 'valley dormant' : home ? 'valley' : 'valley inside'} ref={frame}>
      <div className="departure" aria-hidden="true" />
      <div className="art" aria-hidden="true">
        <svg className="scene" preserveAspectRatio="none" />
        <div className="clouds" />
        <div className="traveler" />
        <svg className="flock" />
        <div className="veil" />
        <svg className="grain">
          <filter id="paper">
            <feTurbulence type="fractalNoise" baseFrequency=".78" numOctaves="3" stitchTiles="stitch" />
          </filter>
          <pattern id="paper-tile" width="180" height="180" patternUnits="userSpaceOnUse">
            <rect width="180" height="180" filter="url(#paper)" />
          </pattern>
          <rect width="100%" height="100%" fill="url(#paper-tile)" />
        </svg>
      </div>
      <div className="threshold" aria-hidden="true" />
      {home && <button className="meadow" aria-label="Stir the mist and send birds across the valley" />}
    </div>
  )
}
