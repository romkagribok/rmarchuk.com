import { CanvasTexture, SRGBColorSpace } from 'three'

// Paint the far forest once per orientation. The opening between the pines
// sits behind the oak, with the same ground line as the orthographic camera.
export function woodland(compact: boolean) {
  const paper = document.createElement('canvas')
  const w = (paper.width = compact ? 900 : 1920)
  const h = (paper.height = compact ? 1640 : 1200)
  const ctx = paper.getContext('2d')!
  let seed = 115
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const horizon = compact ? 0.694 : 0.736
  const base = compact ? 0.718 : 0.793
  const wash = ctx.createLinearGradient(0, 0, 0, h)
  wash.addColorStop(0, '#e4e4c9')
  wash.addColorStop(0.48, '#f5eac8')
  wash.addColorStop(horizon, '#b2bc89')
  wash.addColorStop(base, '#8b985c')
  wash.addColorStop(0.92, '#536945')
  wash.addColorStop(1, '#2d4737')
  ctx.fillStyle = wash
  ctx.fillRect(0, 0, w, h)

  function pine(x: number, y: number, height: number, width: number) {
    // Leave an uneven strip of sky for the navigation and page title.
    const sky = !compact && x < w * 0.25 ? 0.26 : 0.11
    height = Math.min(height, y - h * (sky + 0.095 * Math.sin(x / 48) ** 2))
    ctx.beginPath()
    for (const sign of [-1, 1]) {
      ctx.moveTo(x, y - height)
      for (let k = 1; k <= 30; k++) {
        const t = k / 30
        const r = width * t ** 0.76 * (0.6 + rand() * 0.46) * sign
        const b = y - height * (1 - t * 0.9)
        ctx.lineTo(x + r * 0.38, b)
        ctx.lineTo(x + r, b + height * 0.054)
        ctx.lineTo(x + r * 0.64, b + height * 0.041)
        ctx.lineTo(x + r * 0.74, b + height * 0.055)
        ctx.lineTo(x + r * 0.25, b + height * 0.035)
      }
      ctx.lineTo(x, y - height * 0.08)
      ctx.closePath()
    }
    ctx.fill()
    ctx.fillRect(x - width * 0.046, y - height * 0.57, width * 0.092, height * 0.57)
  }

  // Successively darker silhouettes follow the sides of the clearing.
  const ranks = ['#bdc6ae', '#95aa91', '#65816c', '#3c6050', '#233f34']
  ranks.forEach((color, depth) => {
    const count = compact ? 82 : 154
    ctx.fillStyle = color
    for (let i = 0; i < count; i++) {
      const x = i / count
      const edge = Math.abs(x - 0.5) * 2
      if (depth > 1 && edge < 0.19 * depth + rand() * 0.12) continue
      const floor = h * (horizon - 0.13 + 0.038 * depth - 0.085 * edge * edge + rand() * 0.047)
      const height = h * (0.11 + edge ** 2 * 0.39 + 0.04 * depth) * (0.64 + rand() * 0.67)
      pine(x * w, floor, height, height * (0.078 + 0.073 * rand()))
    }
    const mist = ctx.createLinearGradient(0, (horizon - 0.29) * h, 0, (horizon + 0.04) * h)
    mist.addColorStop(0, '#e4efd500')
    mist.addColorStop(0.79, '#dfe5c872')
    mist.addColorStop(1, '#e2dca900')
    ctx.fillStyle = mist
    ctx.fillRect(0, 0, w, h)
  })

  function pool(x: number, y: number, rx: number, ry: number, color: string) {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(rx, ry)
    const light = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
    light.addColorStop(0, color)
    light.addColorStop(1, color.slice(0, 7) + '00')
    ctx.fillStyle = light
    ctx.fillRect(-1, -1, 2, 2)
    ctx.restore()
  }
  pool(w * 0.49, h * 0.54, w * 0.44, h * 0.38, '#fff3c6a8')

  // The ground and its dappled light extend all the way to the foreground.
  for (let i = 0; i < 280; i++) {
    const x = rand(),
      y = horizon + rand() * (1 - horizon)
    pool(
      x * w,
      y * h,
      w * (0.025 + rand() * 0.095),
      h * (0.004 + rand() * 0.031),
      rand() < 0.45 ? '#283d2d71' : '#ebd78d57',
    )
  }
  pool(w * 0.5, base * h, w * 0.38, h * 0.073, '#273121ee')
  pool(w * 0.5, base * h, w * 0.2, h * 0.032, '#121c10f5')
  for (const side of [0, 1]) {
    pool(w * side, h * 0.75, w * 0.31, h * 0.38, '#143527d9')
    for (let i = 0; i < 5; i++) {
      const offset = rand() * 0.09
      const x = w * (side === 0 ? offset : 1 - offset)
      ctx.fillStyle = i % 2 ? '#203c31' : '#325143'
      pine(x, (0.72 + rand() * 0.13) * h, h * (0.29 + rand() * 0.57), h * (0.034 + rand() * 0.095))
    }
  }
  const blades = ['#233e30', '#4f683c', '#7e914c', '#b1b970', '#e2cd82']
  for (let i = 0; i < 14500; i++) {
    const x = rand(),
      y = horizon - 0.02 + rand() * (1.06 - horizon)
    const edge = Math.abs(x - 0.5) * 2
    const size = (y - horizon + 0.03) * h * (0.018 + rand() ** 4 * 0.19) * (0.42 + edge)
    ctx.fillStyle = blades[Math.min(4, Math.floor(rand() * 4 + (1 - edge) * 0.8))]
    ctx.globalAlpha = 0.38 + rand() * 0.53
    ctx.beginPath()
    ctx.moveTo(x * w, y * h)
    ctx.lineTo(x * w + 1 + size * 0.064, y * h)
    ctx.lineTo(x * w + size * (rand() - 0.5), y * h - size)
    ctx.fill()
  }
  ctx.globalAlpha = 1
  const shade = ctx.createLinearGradient(0, h * 0.82, 0, h)
  shade.addColorStop(0, '#132c2400')
  shade.addColorStop(1, '#122a22c9')
  ctx.fillStyle = shade
  ctx.fillRect(0, h * 0.82, w, h * 0.18)

  const texture = new CanvasTexture(paper)
  texture.colorSpace = SRGBColorSpace
  texture.repeat.x = 0.938
  return texture
}
