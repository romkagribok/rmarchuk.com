'use client'

import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'

export default function JournalReader({ children }: { children: ReactNode }) {
  const paper = useRef<HTMLElement>(null)
  const touch = useRef<{ x: number; y: number } | null>(null)
  const [{ page, count, stride }, setLayout] = useState({ page: 1, count: 1, stride: 0 })
  const [turn, setTurn] = useState(0)

  useLayoutEffect(() => {
    const article = paper.current!
    // Without JS the entire server-rendered article remains in document flow.
    // The browser fragments rich text into columns without splitting its DOM.
    article.dataset.paged = ''
    let active = true
    function measure() {
      if (!active || !article.clientWidth) return
      const gap = parseFloat(getComputedStyle(article).columnGap)
      const total = article.scrollWidth + gap
      const pages = Math.max(1, Math.round(total / (article.clientWidth + gap)))
      setLayout(previous => {
        const progress = (previous.page - 1) / previous.count
        const last = previous.page === previous.count && previous.count > 1
        return {
          count: pages,
          page: last ? pages : 1 + Math.floor(progress * pages),
          stride: total / pages,
        }
      })
      setTurn(0)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(article)
    document.fonts.ready.then(measure)
    return () => {
      active = false
      observer.disconnect()
      delete article.dataset.paged
    }
  }, [])

  useLayoutEffect(() => {
    const article = paper.current!
    article.scrollLeft = (page - 1) * stride
  }, [page, stride])

  function move(step: number) {
    const next = page + step
    if (next < 1 || next > count) return
    setLayout(layout => ({ ...layout, page: next }))
    setTurn(step)
  }

  return (
    <div
      className="journal-reader"
      onKeyDown={event => {
        if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault()
          move(event.key === 'ArrowRight' ? 1 : -1)
        }
      }}
    >
      <article
        className="journal-entry"
        ref={paper}
        tabIndex={count > 1 ? 0 : undefined}
        onScroll={event => {
          // Tabbing to a link or finding text can reveal another column.
          const article = event.currentTarget
          if (!stride || Math.abs(article.clientWidth + parseFloat(getComputedStyle(article).columnGap) - stride) > 1) return
          const visible = Math.max(1, Math.min(count, 1 + Math.round(article.scrollLeft / stride)))
          if (visible !== page) {
            setTurn(0)
            setLayout(layout => ({ ...layout, page: visible }))
          }
        }}
        onTouchStart={event => {
          const point = event.touches[0]
          touch.current = event.touches.length === 1 ? { x: point.clientX, y: point.clientY } : null
        }}
        onTouchEnd={event => {
          const start = touch.current
          touch.current = null
          if (!start || !window.getSelection()?.isCollapsed) return
          const end = event.changedTouches[0]
          const dx = end.clientX - start.x
          if (Math.abs(dx) > Math.max(48, 2 * Math.abs(end.clientY - start.y))) move(dx < 0 ? 1 : -1)
        }}
      >
        {children}
      </article>
      {count > 1 && (
        <div className="journal-pager">
          <button aria-label="Previous page" aria-disabled={page === 1} onClick={() => move(-1)}>←</button>
          <span aria-live="polite" aria-atomic="true">Page {page} of {count}</span>
          <button aria-label="Next page" aria-disabled={page === count} onClick={() => move(1)}>→</button>
        </div>
      )}
      {turn !== 0 && <div key={page} className="journal-leaf journal-step" data-back={turn < 0} aria-hidden="true" />}
    </div>
  )
}
