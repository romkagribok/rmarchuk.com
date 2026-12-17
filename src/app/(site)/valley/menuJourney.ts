type Journey = { from: string; to: string; page?: HTMLElement; articleOffset: number }

let pending: Journey | undefined

export function clearMenuJourney() {
  pending = undefined
}

// Link calls onNavigate only for client navigation in this tab. Keep the
// snapshot detached until the matching route commits, even on a slow load.
export function prepareMenuJourney(from: string, to: string) {
  clearMenuJourney()
  const section = '/' + from.split('/')[1]
  if (section === to || !['/projects', '/experience', '/journal'].includes(section)) return
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  // The oak and summit retain their own scenes. Record the explicit click
  // so Back and direct fragment visits don't trigger the About journey.
  if (to === '/' && section !== '/journal') {
    pending = { from, to, articleOffset: 0 }
    return
  }
  const source = document.querySelector<HTMLElement>('main:not(.departure main)')
  if (!source) return
  const page = source.cloneNode(true) as HTMLElement
  page.inert = true
  // The real page keeps its last animated leaf after a turn. A fresh copy
  // would play that turn all over again while the desk is fading out.
  page.querySelector('.journal-step')?.remove()
  page.style.transform = `translateY(${source.getBoundingClientRect().top}px)`
  const articleOffset = source.querySelector('.journal-entry')?.scrollLeft ?? 0
  pending = { from, to, page, articleOffset }
}

// Both persistent layout effects read the same navigation before the
// header's passive effect releases the snapshot.
export function menuDeparture(from: string, to: string) {
  return pending?.from === from && pending.to === to ? pending : undefined
}
