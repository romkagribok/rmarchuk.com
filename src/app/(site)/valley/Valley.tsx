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

  const previous = useRef(path)
  useLayoutEffect(() => {
    const element = frame.current!
    const from = previous.current
    previous.current = path
    const entering = grove && from === '/'
    const leaving = home && (from === '/projects' || from.startsWith('/projects/'))
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    // The shared layout survives Link navigation and history traversal.
    // Keep the outgoing engraving intact until we pass through its trees.
    const unmount = grove ? undefined : mountValley(element, home)
    const scene = element.querySelector<SVGSVGElement>('.scene')!
    const departure = element.querySelector('.departure')!
    function clearJourney() {
      element.removeAttribute('data-journey')
      departure.replaceChildren()
    }
    function finish() {
      clearJourney()
      if (grove) {
        scene.replaceChildren()
        delete scene.dataset.size
      }
    }
    if ((!entering && !leaving) || reduce.matches) {
      finish()
      return unmount
    }

    // Capture before the outgoing page's passive effects dispose its renderer.
    if (leaving && from === '/projects') departure.dispatchEvent(new Event('freeze-oak'))
    element.dataset.journey = entering ? 'in' : 'out'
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
  }, [path, home, grove])

  return (
    <div className={grove ? 'valley dormant' : home ? 'valley' : 'valley inside'} ref={frame}>
      <div className="departure" aria-hidden="true" />
      <div className="art" aria-hidden="true">
        <svg className="scene" preserveAspectRatio="none" />
        <div className="clouds" />
        <svg className="flock" />
        <div className="veil" />
        <svg className="grain">
          <filter id="paper">
            <feTurbulence type="fractalNoise" baseFrequency=".78" numOctaves="3" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#paper)" />
        </svg>
      </div>
      <div className="threshold" aria-hidden="true" />
      {home && <button className="meadow" aria-label="Stir the mist and send birds across the valley" />}
    </div>
  )
}
