'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { mountValley } from './motion'
import './valley.css'

export default function Valley() {
  const frame = useRef<HTMLDivElement>(null)
  const path = usePathname()
  const home = path === '/'
  const grove = path === '/projects'

  useEffect(() => {
    if (frame.current) return mountValley(frame.current, home)
  }, [home, grove])

  if (grove) return null

  return (
    <div className={home ? 'valley' : 'valley inside'} ref={frame}>
      <div className="art" aria-hidden="true">
        <svg className="scene" preserveAspectRatio="none" />
        <div className="clouds" />
        <div className="light" />
        <svg className="flock" />
        <div className="veil" />
        <svg className="grain">
          <filter id="paper">
            <feTurbulence type="fractalNoise" baseFrequency=".78" numOctaves="3" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#paper)" />
        </svg>
      </div>
      {home && <button className="meadow" aria-label="Stir the mist and send birds across the valley" />}
    </div>
  )
}
