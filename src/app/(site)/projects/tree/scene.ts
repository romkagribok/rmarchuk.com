import {
  AdditiveBlending,
  BufferGeometry,
  Float32BufferAttribute,
  Mesh,
  OrthographicCamera,
  Points,
  PointsMaterial,
  Scene,
  WebGLRenderer,
  Vector3,
  Sprite,
} from 'three'
import { makeOak } from './geometry'
import { makePendant } from './pendant'
import { turnOak } from './turn'
import { woodland } from './woodland'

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
  let forest: ReturnType<typeof woodland> | undefined
  scene.add(oak)

  const lights = new BufferGeometry()
  const sparks = new Float32Array(3 * 74)
  for (let i = 0; i < sparks.length; i += 3) {
    sparks[i] = Math.sin(i * 7.7) * 5
    sparks[i + 1] = 1.8 + Math.cos(i * 3.2) * 1.66
    sparks[i + 2] = Math.sin(i * 4.34) * 3
  }
  lights.setAttribute('position', new Float32BufferAttribute(sparks, 3))
  const fireflies = new Points(
    lights,
    new PointsMaterial({
      color: 0xffd767,
      size: 2.8,
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
    }),
  )
  scene.add(fireflies)

  const motion = matchMedia('(prefers-reduced-motion: reduce)')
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
            Math.abs(screen.y - near.screen.y) < Math.max(lamp.tall, near.tall) + 4,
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
    const angle = motion.matches ? 0 : (progress - 0.4) * (compact ? 0.32 : 0.61) + x * 0.13
    const focus = (compact ? 3.32 : 3.24) + progress * 0.28
    camera.position.set(Math.sin(angle) * 18, focus + 3.1 + progress * 1.9 + y * 0.55, Math.cos(angle) * 18)
    camera.lookAt(0, focus, 0)
    camera.zoom = 1 + progress * (compact ? 0.055 : 0.115)
    camera.updateProjectionMatrix()
    oak.rotation.y = turn.advance(ease)
    fireflies.rotation.y = progress * 0.52 + x * 0.08
    fireflies.position.y = progress * 0.19 + y * 0.1
    if (forest) forest.offset.x = 0.031 + angle * 0.06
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
    const height = canvas.clientHeight
    scroll = motion.matches ? 0 : Math.min(1, Math.max(0, window.scrollY / Math.max(1, height * 0.74)))
    if (motion.matches) horizontal = vertical = 0
    wake()
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    const portrait = w / h < 0.92
    if (!forest || compact !== portrait) {
      forest?.dispose()
      forest = woodland(portrait)
      scene.background = forest
    }
    compact = portrait
    const half = compact ? 7.48 : Math.max(5.52, (6.12 * h) / w)
    camera.top = half
    camera.bottom = -half
    camera.right = (half * w) / h
    camera.left = -camera.right
    const mounts = anchors(camera.right)
    lanterns.forEach(({ pivot }, i) => pivot.position.copy(mounts[i]))
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.65))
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
  window.addEventListener('scroll', track, { passive: true, signal })
  document.addEventListener('visibilitychange', wake, { signal })
  motion.addEventListener('change', track, { signal })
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
    forest?.dispose()
    scene.traverse((obj) => {
      if (obj instanceof Sprite) {
        obj.material.map?.dispose()
        obj.material.dispose()
      }
      if (obj instanceof Mesh || obj instanceof Points) {
        obj.geometry.dispose()
        obj.material.dispose()
      }
    })
    renderer.dispose()
  }
}
