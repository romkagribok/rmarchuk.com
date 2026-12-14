'use client'

import { useEffect, useRef } from 'react'

export default function Oak() {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const surface = canvas.current
    if (!surface || !window.WebGL2RenderingContext) return
    const context = surface.getContext('webgl2', {
      alpha: true,
      antialias: true,
      powerPreference: 'low-power',
    })
    if (!context) return
    let dispose: (() => void) | undefined
    let cancelled = false
    function loseContext() {
      surface?.removeAttribute('data-ready')
      dispose?.()
      dispose = undefined
    }
    surface.addEventListener('webglcontextlost', loseContext)
    import('./scene')
      .then(({ mountTree }) => {
        if (cancelled) return
        dispose = mountTree(surface, context)
      })
      .catch(() => {
        // The complete, linked project index is server rendered without WebGL.
        surface.removeAttribute('data-ready')
      })
    return () => {
      cancelled = true
      surface.removeEventListener('webglcontextlost', loseContext)
      dispose?.()
    }
  }, [])
  return (
    <>
      <canvas className="oak" aria-hidden="true" ref={canvas} />
      <div
        className="turn"
        role="slider"
        tabIndex={0}
        aria-label="Turn the oak"
        aria-valuemin={0}
        aria-valuemax={359}
        aria-valuenow={0}
        aria-valuetext="0 degrees"
      />
      <button className="reset-view" hidden>
        Reset view
      </button>
    </>
  )
}
