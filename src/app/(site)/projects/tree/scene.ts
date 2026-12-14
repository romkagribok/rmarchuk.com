import { Mesh, OrthographicCamera, Scene, WebGLRenderer, Vector3, Sprite } from 'three'
import { makeOak } from './geometry'
import { makePendant } from './pendant'
import { turnOak } from './turn'

export function mountTree(canvas: HTMLCanvasElement, context: WebGL2RenderingContext) {
  const renderer = new WebGLRenderer({ canvas, context, alpha: true })
  const scene = new Scene()
  const camera = new OrthographicCamera(-8, 8, 5, -5, 0.1, 64)
  const { oak, anchors } = makeOak()
  const links = canvas.parentElement!.querySelectorAll<HTMLAnchorElement>('.plantings a')
  const lanterns = Array.from(links, (link, i) => {
    const pendant = makePendant([1.63, 1.74, 2.47][i])
    oak.add(pendant.pivot)
    const caption = link.querySelector('strong')!
    return { ...pendant, link, caption, screen: new Vector3(), behind: false, half: 0, tall: 0 }
  })
  const byDepth = [...lanterns]
  scene.add(oak)

  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const touch = matchMedia('(pointer: coarse)')
  const events = new AbortController()
  const { signal } = events
  let frame = 0,
    scroll = 0,
    horizontal = 0,
    vertical = 0,
    active = true
  let progress = 0,
    x = 0,
    y = 0,
    last = 0,
    compact = false

  const turn = turnOak(canvas.parentElement!, wake, signal)

  // A project's hit area covers its glass and its caption. Both follow
  // the same world position even when the camera and the cord are moving.
  function alignLinks() {
    const pixelsPerUnit = (canvas.clientHeight * camera.zoom) / (camera.top - camera.bottom)
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    for (const lamp of lanterns) {
      const { light, screen, caption } = lamp
      lamp.half = caption.offsetWidth / 2
      lamp.tall = caption.offsetHeight
      light.getWorldPosition(screen)
      const depth = screen.dot(camera.position) - screen.y * camera.position.y
      screen.project(camera)
      screen.x = ((screen.x + 1) * width) / 2
      screen.y = ((1 - screen.y) * height) / 2
      // When a lantern passes behind the trunk, its caption should too.
      lamp.behind = depth < 0 && Math.abs(screen.x - width / 2) < 0.74 * pixelsPerUnit
    }
    byDepth.sort((a, b) => a.screen.z - b.screen.z)
    const visible: typeof lanterns = []
    for (const lamp of byDepth) {
      const { screen, link, behind } = lamp
      // Hide a caption only when its badge would actually overlap a nearer one.
      const covered =
        behind ||
        visible.some(
          (near) =>
            Math.abs(screen.x - near.screen.x) < lamp.half + near.half + 6 &&
            // Captions start below the glass. A taller lower caption only extends down.
            screen.y + lamp.tall + 4 > near.screen.y &&
            near.screen.y + near.tall + 4 > screen.y,
        )
      link.toggleAttribute('data-covered', covered)
      if (!covered) visible.push(lamp)
      link.style.left = (screen.x / width) * 100 + '%'
      link.style.top = (screen.y / height) * 100 + '%'
      link.style.setProperty('--lamp-size', pixelsPerUnit + 'px')
    }
  }

  function draw(now: number) {
    frame = 0
    if (!active || document.hidden) return
    const ease = motion.matches ? 1 : 1 - Math.exp(-Math.min(80, now - last) / 130)
    last = now
    progress += (scroll - progress) * ease
    x += (horizontal - x) * ease
    y += (vertical - y) * ease
    const angle = motion.matches ? 0 : progress * (compact ? 0.22 : 0.38) + x * 0.13
    const focus = (compact ? 3.32 : 3.24) + progress * 0.08
    camera.position.set(Math.sin(angle) * 18, focus + 3.1 + progress * 1.9 + y * 0.55, Math.cos(angle) * 18)
    camera.lookAt(0, focus, 0)
    camera.zoom = 1 + progress * (compact ? 0.025 : 0.04)
    camera.updateProjectionMatrix()
    oak.rotation.y = turn.advance(ease)
    lanterns.forEach(({ pivot, glow, link }, i) => {
      const selected = link.matches(':hover, :focus-visible')
      const swing = (horizontal - x) * 0.05 + (scroll - progress) * 0.12
      pivot.rotation.z = motion.matches ? 0 : swing * (1 - i * 0.12)
      glow.scale.setScalar(selected ? 3.2 : 2.1)
    })
    renderer.render(scene, camera)
    alignLinks()
    if (!canvas.dataset.ready) canvas.dataset.ready = 'true'
    // Request frames only during interaction or while the camera settles.
    if (
      !motion.matches &&
      (turn.moving || Math.abs(scroll - progress) + Math.abs(horizontal - x) + Math.abs(vertical - y) > 0.001)
    )
      wake()
  }
  function wake() {
    if (!frame && active && !document.hidden) frame = requestAnimationFrame(draw)
  }
  function track() {
    const distance = Math.max(1, canvas.clientHeight * 0.74)
    scroll = motion.matches || touch.matches ? 0 : Math.min(1, Math.max(0, window.scrollY / distance))
    if (motion.matches || touch.matches) horizontal = vertical = 0
    wake()
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    compact = w / h <= 0.92
    const half = compact ? 7.48 : Math.max(5.52, (6.12 * h) / w)
    camera.top = half
    camera.bottom = -half
    camera.right = (half * w) / h
    camera.left = -camera.right
    const mounts = anchors(camera.right)
    lanterns.forEach(({ pivot }, i) => pivot.position.copy(mounts[i]))
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, touch.matches ? 1.35 : 1.65))
    renderer.setSize(w, h, false)
    track()
  }
  for (const { link } of lanterns) {
    link.addEventListener(
      'focus',
      () => {
        if (link.matches(':focus-visible') && link.hasAttribute('data-covered')) turn.restore()
        wake()
      },
      { signal },
    )
    for (const event of ['blur', 'pointerenter', 'pointerleave'])
      link.addEventListener(event, wake, { signal })
  }
  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType === 'touch' || motion.matches) return
      horizontal = e.clientX / window.innerWidth - 0.5
      vertical = e.clientY / window.innerHeight - 0.5
      wake()
    },
    { signal },
  )
  // WebGL clears the drawing buffer after compositing. Repaint the current
  // pose only on departure, without advancing the camera or the lanterns.
  const departure = document.querySelector('.valley .departure')
  departure?.addEventListener(
    'freeze-oak',
    () => {
      if (!canvas.dataset.ready || context.isContextLost()) return
      const still = document.createElement('canvas')
      still.width = canvas.width
      still.height = canvas.height
      const copy = still.getContext('2d')
      if (!copy) return
      renderer.render(scene, camera)
      copy.drawImage(canvas, 0, 0)
      departure.replaceChildren(still)
    },
    { signal },
  )
  // Leave vertical panning to the browser on phones. Dragging still turns the oak.
  window.addEventListener('scroll', () => {
    if (!touch.matches && !motion.matches) track()
  }, { passive: true, signal })
  document.addEventListener('visibilitychange', wake, { signal })
  motion.addEventListener('change', track, { signal })
  touch.addEventListener('change', resize, { signal })
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  const visibility = new IntersectionObserver(([entry]) => {
    active = entry.isIntersecting
    wake()
  })
  visibility.observe(canvas)
  resize()
  return () => {
    events.abort()
    // Context loss restores the still and its matching CSS link positions.
    for (const { link } of lanterns) {
      link.removeAttribute('data-covered')
      for (const key of ['left', 'top', '--lamp-size']) link.style.removeProperty(key)
    }
    observer.disconnect()
    visibility.disconnect()
    cancelAnimationFrame(frame)
    scene.traverse((obj) => {
      if (obj instanceof Sprite) {
        obj.material.map?.dispose()
        obj.material.dispose()
      }
      if (obj instanceof Mesh) {
        obj.geometry.dispose()
        obj.material.dispose()
      }
    })
    renderer.dispose()
  }
}
