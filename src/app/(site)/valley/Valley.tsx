'use client'

import { usePathname } from 'next/navigation'
import { useLayoutEffect, useRef } from 'react'
import { mountValley } from './motion'
import './valley.css'

export default function Valley() {
  const frame = useRef<HTMLDivElement>(null)
  const path = usePathname()
  const home = path === '/'
  const grove = path === '/projects'
  const summit = path === '/experience'
  const dormant = grove || summit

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
    const entering = dormant && from === '/'
    const descending = home && from === '/experience'
    const leaving = descending || (home && (from === '/projects' || from.startsWith('/projects/')))
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    // The shared layout survives Link navigation and history traversal.
    // Keep the outgoing engraving until the trees or clouds cover it.
    const unmount = dormant ? undefined : mountValley(element, home, leaving)
    const scene = element.querySelector<SVGSVGElement>('.scene')!
    const departure = element.querySelector('.departure')!
    function clearJourney() {
      element.removeAttribute('data-journey')
      departure.replaceChildren()
    }
    function finish() {
      clearJourney()
      if (dormant && !summit) {
        scene.replaceChildren()
        delete scene.dataset.size
      }
    }
    const lastView = mountain.current
    if (!summit) mountain.current = null
    // Do not let smooth scrolling move the landing page under the return.
    if (descending) window.scrollTo({ top: 0, behavior: 'instant' })
    if ((!entering && !leaving) || reduce.matches) {
      finish()
      return unmount
    }

    // Capture before the outgoing page's passive effects dispose its renderer.
    if (leaving && from === '/projects') departure.dispatchEvent(new Event('freeze-oak'))
    if (descending && lastView) {
      const copy = lastView.page.cloneNode(true) as HTMLElement
      copy.inert = true
      copy.style.transform = `translateY(-${lastView.offset}px)`
      departure.append(copy)
    }
    if (summit) element.dataset.journey = 'ascent'
    else if (descending) element.dataset.journey = 'descent'
    else element.dataset.journey = entering ? 'in' : 'out'
    const animation = element.querySelector('.art')!.getAnimations()[0]
    animation?.addEventListener('finish', finish)
    reduce.addEventListener('change', finish)
    const fallback = window.setTimeout(finish, 1700)
    return () => {
      animation?.removeEventListener('finish', finish)
      reduce.removeEventListener('change', finish)
      window.clearTimeout(fallback)
      clearJourney()
      unmount?.()
    }
  }, [path, home, dormant, summit])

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
