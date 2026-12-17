import { engrave } from './engrave'

type Flight = { a: number; b: number; t: number; group: SVGPathElement[] }
const clamp = (v: number, low: number, high: number) => Math.min(high, Math.max(low, v))

// Keep one engraving across routes. A hidden section has no layout box,
// so use the same viewport breakpoint as the home landmarks.
function prepareScene(scene: SVGSVGElement, small: boolean, home: boolean) {
  const size = (small ? 'compact' : 'wide') + (home ? '-home' : '')
  if (scene.dataset.size === size) return
  engrave(scene, small, home)
  scene.dataset.size = size
}

export function warmValley(frame: HTMLElement) {
  const scene = frame.querySelector<SVGSVGElement>('.scene')!
  const compact = matchMedia('(max-width: 600px) and (orientation: portrait), (max-aspect-ratio: 9/10)')
  const prepare = () => {
    // The traveler is a CSS background, normally fetched only on reveal.
    if (!scene.dataset.size?.endsWith('-home')) new Image().src = '/traveler.svg'
    prepareScene(scene, compact.matches, true)
  }
  if (window.requestIdleCallback) {
    const id = window.requestIdleCallback(prepare)
    return () => window.cancelIdleCallback(id)
  }
  const timer = window.setTimeout(prepare, 150)
  return () => window.clearTimeout(timer)
}

export function mountValley(frame: HTMLElement, home: boolean, returning: boolean) {
  const scene = frame.querySelector<SVGSVGElement>('.scene')!
  const field = frame.querySelector<HTMLButtonElement>('.meadow')
  const traveler = frame.querySelector<HTMLElement>('.traveler')!
  const clouds = frame.querySelector<HTMLElement>('.clouds')!
  const flock = frame.querySelector<SVGSVGElement>('.flock')!
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const lightMotion = matchMedia('(pointer: coarse), (max-width: 760px)')
  const motion = () => home && !reduce.matches && !frame.hasAttribute('data-journey')
  const events = new AbortController()
  const { signal } = events
  let width = 0, height = 0
  let small: boolean
  let layers: SVGGElement[] = []
  let flight: Flight | null = null
  let raf = 0,
    start = -Infinity,
    x = 0.5,
    y = 0.72,
    tx = 0.5,
    ty = 0.72,
    focus = 0,
    hold = 0,
    prev = 0

  function layout() {
    width = frame.clientWidth
    height = frame.clientHeight
    const narrow = width / height <= 0.9 || (width <= 600 && width <= height)
    if (small !== narrow) {
      small = narrow
      prepareScene(scene, small, home)
      layers = Array.from(scene.querySelectorAll('[data-layer]'))
      paint(0)
    }
    flock.setAttribute('viewBox', '0 0 ' + width + ' ' + height)
  }
  function paint(open: number) {
    const dy = small ? 370 : 0
    layers.forEach((el, i) => {
      const sy = i < 2 ? (small ? 1.35 : 0.89) : 1
      const sx = 1.006
      const move = (x - 0.5) * [2, 4, 9, 13, 17][i],
        lift = (y - 0.72) * [1, 3, 4, 5, 7][i]
      if (home && i === 4) {
        // Match the road's parallax, including the scene's 3% overscan.
        traveler.style.translate = `${move * width * 1.03 / (small ? 660 : 1200)}px ${lift * height / (small ? 1180 : 810)}px`
      }
      el.setAttribute(
        'transform',
        'translate(' + (move - 2) + ' ' + (dy + (1 - sy) * 540 + lift) + ' ) scale(' + sx + ' ' + sy + ')',
      )
      el.setAttribute(
        'opacity',
        ([0.81, 0.86, 0.98, 0.89, 0.98][i] - open * [0.25, 0.32, 0.26, 0.14, 0.09][i]).toString(),
      )
    })
    frame.style.setProperty('--x', x * 100 + '%')
    frame.style.setProperty('--y', y * 100 + '%')
    clouds.style.opacity = String(0.79 + 0.19 * open - 0.1 * focus)
  }
  function wake() {
    if (!raf) raf = requestAnimationFrame(tick)
  }
  function rise(a: number, b: number, n: number) {
    if (!motion()) return
    flock.replaceChildren()
    const group: SVGPathElement[] = []
    for (let i = 0; i < n; i++) {
      const bird = document.createElementNS('http://www.w3.org/2000/svg', 'path')
      bird.setAttribute('fill', 'none')
      bird.setAttribute('stroke', '#513e2c')
      bird.setAttribute('stroke-width', '1.15')
      bird.setAttribute('stroke-linecap', 'round')
      flock.append(bird)
      group.push(bird)
    }
    flight = { a, b, group, t: performance.now() }
    wake()
  }
  function tick(now: number) {
    raf = 0
    if (!motion()) return
    // On touch screens only the birds move. Updating the five engraving
    // groups per frame makes WebKit rasterize the whole masked landscape.
    if (!lightMotion.matches) {
      const dt = clamp(now - prev || 16, 0, 60)
      prev = now
      const k = 1 - Math.exp(-dt / 245)
      if (now > hold) {
        tx = 0.5
        ty = 0.72
      }
      x += (tx - x) * k
      y += (ty - y) * k
      focus += ((now < hold ? 1 : 0) - focus) * k
      const open = clamp(1 - (now - start) / 2150, 0, 1) ** 2
      paint(open)
      if (open > 0 || now < hold || focus > 0.003 || Math.abs(x - tx) + Math.abs(y - ty) > 0.0004)
        wake()
    }
    if (flight) {
      const { a, b, t, group } = flight,
        dir = a > 0.55 ? -1 : 1
      const elapsed = now - t
      group.forEach((bird, i) => {
        const z = clamp((elapsed - i * 140) / (4100 + i * 160), 0, 1),
          wing = Math.sin(z * 47 + i) * 1.5 - 1.2
        const xx =
          (a + dir * ((0.24 - 0.012 * i) * z - 0.026 * i + 0.011 * Math.sin(z * 6 + i))) * width
        const yy =
          (b - 0.016 * i - (0.11 + i * 0.014) * (1 - Math.pow(1 - z, 2)) - 0.009 * Math.sin(z * 8 + i)) *
          height
        const size = (small ? 0.82 : 1.08) * (1 - 0.46 * z)
        bird.setAttribute(
          'transform',
          'translate(' +
            xx +
            ' ' +
            yy +
            ') rotate(' +
            dir * (-12 + 13 * Math.sin(z * 7 + i)) +
            ') scale(' +
            size +
            ')',
        )
        bird.setAttribute('opacity', String(0.82 * Math.min(1, z * 9, (1 - z) * 4)))
        bird.setAttribute(
          'd',
          'M-5 ' + wing + ' Q-2 ' + (wing - 0.6) + ' 0 1.1 Q2 ' + (wing - 0.5) + ' 5 ' + (wing - 0.6),
        )
      })
      if (elapsed > 5300) {
        flight = null
        flock.replaceChildren()
      }
    }
    if (flight) wake()
  }
  function aim(event: PointerEvent) {
    if (!motion() || lightMotion.matches || (event.type === 'pointermove' && event.pointerType === 'touch')) return
    if (window.scrollY > height * .25) return
    tx = clamp(event.clientX / width, 0.04, 0.96)
    ty = clamp(event.clientY / height, 0.56, 0.94)
    hold = performance.now() + (event.pointerType === 'touch' ? 1800 : 1100)
    wake()
  }

  function reset() {
    cancelAnimationFrame(raf)
    flight = null
    flock.replaceChildren()
    raf = hold = focus = 0
    x = tx = 0.5
    y = ty = 0.72
    if (!motion() || lightMotion.matches) paint(0)
    else {
      start = performance.now()
      x = 0.48
      y = 0.735
    }
    rise(0.236, 0.779, 2)
  }

  layout()
  const observer = new ResizeObserver(layout)
  observer.observe(frame)
  if (home) {
    window.addEventListener('pointermove', aim, { signal })
    window.addEventListener('pointerdown', aim, { signal })
    field?.addEventListener(
      'click',
      (event) => {
        if (event.detail === 0) rise(0.49, 0.78, 3)
        else
          rise(
            clamp(event.clientX / width, 0.04, 0.96),
            clamp((event.clientY + window.scrollY) / height, 0.7, 0.86),
            3,
          )
      },
      { signal },
    )
    reduce.addEventListener('change', reset, { signal })
    lightMotion.addEventListener('change', reset, { signal })
  }
  // A journey already brings the valley into view. Replaying the initial
  // arrival here would invalidate every engraving layer during the zoom.
  if (!returning) reset()

  return () => {
    events.abort()
    observer.disconnect()
    cancelAnimationFrame(raf)
    flock.replaceChildren()
  }
}
