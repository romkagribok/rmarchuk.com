// Horizontal gestures turn the oak. Native vertical panning and pinch zoom
// remain available, including when a gesture starts over the canopy.
export function turnOak(clearing: HTMLElement, wake: () => void, signal: AbortSignal) {
  const control = clearing.querySelector<HTMLElement>('.turn')!
  const reset = clearing.querySelector<HTMLButtonElement>('.reset-view')!
  const circle = 2 * Math.PI
  let pointer: number | undefined
  let start = 0
  let origin = 0
  let target = 0
  let angle = 0

  function turn(value: number) {
    target = value
    const degrees = ((Math.round((target * 360) / circle) % 360) + 360) % 360
    control.setAttribute('aria-valuenow', String(degrees))
    control.setAttribute('aria-valuetext', degrees + ' degrees')
    reset.hidden = degrees === 0
    wake()
  }
  function restore() {
    // Unwind by the shortest path even after several full revolutions.
    turn(Math.round(angle / circle) * circle)
  }
  reset.addEventListener(
    'click',
    () => {
      control.focus({ preventScroll: true })
      restore()
    },
    { signal },
  )
  control.addEventListener(
    'keydown',
    (event) => {
      const step = circle / 12
      switch (event.key) {
        case 'ArrowLeft':
        case 'ArrowDown':
          turn(target - step)
          break
        case 'ArrowRight':
        case 'ArrowUp':
          turn(target + step)
          break
        case 'Home':
        case 'Escape':
          restore()
          break
        case 'End':
          turn(Math.floor(target / circle) * circle + circle - step)
          break
        default:
          return
      }
      event.preventDefault()
    },
    { signal },
  )
  control.addEventListener(
    'pointerdown',
    (event) => {
      if (!event.isPrimary || event.button !== 0) return
      control.setPointerCapture(event.pointerId)
      pointer = event.pointerId
      start = event.clientX
      origin = angle
    },
    { signal },
  )
  control.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerId !== pointer) return
      turn(origin + ((event.clientX - start) * circle) / Math.min(900, control.clientWidth))
    },
    { signal },
  )
  control.addEventListener(
    'lostpointercapture',
    () => {
      pointer = undefined
    },
    { signal },
  )
  signal.addEventListener('abort', () => {
    reset.hidden = true
  })
  return {
    restore,
    get moving() {
      return angle !== target
    },
    advance(ease: number) {
      angle += (target - angle) * (pointer === undefined ? ease : 1)
      if (Math.abs(target - angle) < 0.001) angle = target
      return angle
    },
  }
}
