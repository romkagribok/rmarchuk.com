import {
  BufferGeometry,
  Color,
  CylinderGeometry,
  DataTexture,
  Float32BufferAttribute,
  Group,
  LinearFilter,
  Mesh,
  MeshBasicMaterial,
  Sprite,
  SpriteMaterial,
  TorusGeometry,
} from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

function amberGlow() {
  const size = 64
  const rgba = new Uint8Array(size * size * 4)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const radius = Math.hypot(x + 0.5 - size / 2, y + 0.5 - size / 2) / (size / 2)
      const intensity = Math.max(0, 1 - radius) ** 2
      rgba.set([255, 255, 255, Math.round(185 * intensity)], 4 * (y * size + x))
    }
  }
  const map = new DataTexture(rgba, size, size)
  map.magFilter = map.minFilter = LinearFilter
  map.needsUpdate = true
  const glow = new Sprite(new SpriteMaterial({ map, color: '#ffb535', transparent: true, depthWrite: false }))
  glow.scale.set(2.1, 2.1, 1)
  return glow
}

// The pivot sits on the bough. All dimensions below are relative to the glass
// so the same world point can anchor the glow and the project link.
export function makePendant(drop: number) {
  const pivot = new Group()
  const parts: BufferGeometry[] = []
  const bronze = '#412719'
  const copper = '#9e5227'
  const brass = '#f3b24e'
  const soot = '#281d18'

  function finish(geometry: BufferGeometry, color: string, lower?: string) {
    const { position, normal } = geometry.attributes
    const rgb = new Float32Array(position.count * 3)
    const top = new Color(color)
    const bottom = new Color(lower ?? color)
    for (let i = 0; i < position.count; i++) {
      // Paint a fixed glint along the left-facing metal. The glass is luminous.
      const shade = lower ? 1 : 0.88 - normal.getX(i) * 0.48 + normal.getY(i) * 0.18
      const tint = position.getY(i) > 0 ? top : bottom
      rgb.set([tint.r * shade, tint.g * shade, tint.b * shade], i * 3)
    }
    geometry.setAttribute('color', new Float32BufferAttribute(rgb, 3))
    parts.push(geometry)
  }

  function tier(y: number, radius: number, base: number, foot: number, color: string, lower?: string) {
    const shape = new CylinderGeometry(radius, foot, y - base, 6, 1, false, Math.PI / 6)
    finish(shape, color, lower)
    shape.translate(0, (y + base) / 2, 0)
  }

  // Cord, bail, peaked copper roof and overhanging eave.
  tier(drop, 0.022, 0.5, 0.022, soot)
  // A narrow brass winding catches light against the dark bark.
  const strand = new CylinderGeometry(0.009, 0.009, drop - 0.5, 6)
  finish(strand, '#edba6d')
  strand.translate(-0.005, (drop + 0.5) / 2, 0.02)
  tier(0.58, 0.032, 0.51, 0.032, copper)
  tier(0.56, 0.033, 0.54, 0.033, brass)
  const bail = new TorusGeometry(0.056, 0.014, 6, 18)
  finish(bail, bronze)
  bail.translate(0, 0.454, 0)
  tier(0.414, 0.035, 0.365, 0.075, bronze)
  tier(0.379, 0.072, 0.355, 0.075, brass)
  tier(0.355, 0.063, 0.274, 0.15, bronze)
  tier(0.274, 0.15, 0.227, 0.266, copper)
  tier(0.227, 0.266, 0.19, 0.237, soot)
  tier(0.194, 0.223, 0.173, 0.223, brass)

  // Six tapered panes and a narrow post along every corner.
  tier(0.173, 0.207, 0.02, 0.188, '#ffa329', '#fffac1')
  tier(0.02, 0.188, -0.18, 0.164, '#fffac1', '#ff9a1c')
  for (let i = 0; i < 6; i++) {
    const post = new CylinderGeometry(0.015, 0.013, 0.37, 5)
    finish(post, bronze)
    post
      .rotateZ(-0.122)
      .translate(0.186, 0, 0)
      .rotateY((i * Math.PI) / 3)
  }

  tier(-0.174, 0.184, -0.2, 0.217, bronze)
  tier(-0.2, 0.217, -0.221, 0.217, brass)
  tier(-0.221, 0.217, -0.25, 0.2, soot)
  tier(-0.25, 0.2, -0.31, 0.068, copper)
  tier(-0.31, 0.078, -0.349, 0.048, bronze)
  tier(-0.349, 0.048, -0.425, 0, brass)

  const light = new Mesh(mergeGeometries(parts), new MeshBasicMaterial({ vertexColors: true }))
  light.position.y = -drop
  const glow = amberGlow()
  light.add(glow)
  pivot.add(light)
  return { pivot, light, glow }
}
