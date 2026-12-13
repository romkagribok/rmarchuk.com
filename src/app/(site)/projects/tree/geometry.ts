import {
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  Mesh,
  MeshBasicMaterial,
  Vector3,
} from 'three'

type Point = [number, number, number]
const vec = (p: Point) => new Vector3(...p)
const tau = Math.PI * 2

// The ink, wood and leaves share one static, vertex-coloured mesh. Changing
// the viewpoint reveals the far limbs without rebuilding the geometry.
export function makeOak() {
  let seed = 837
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const jitter = () => random() * 2 - 1
  const pick = <T>(values: T[]) => values[Math.floor(random() * values.length)]
  const positions: number[] = []
  const colors: number[] = []
  const ink = new Color('#2a2019')
  const pale = new Color('#dcb888')
  const wood = new Color('#855234')
  const light = new Vector3(-0.68, 0.52, 0.53).normalize()

  function triangle(a: Vector3, b: Vector3, c: Vector3, color: Color) {
    positions.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z)
    for (let i = 0; i < 3; i++) colors.push(color.r, color.g, color.b)
  }

  // Sweep a fluted cross section along a curved centreline. Dark, narrow
  // strips follow the grain around each bend, like a cut in a woodblock.
  function limb(points: Vector3[], base: number, tip: number) {
    const curve = new CatmullRomCurve3(points)
    const segments = (points.length - 1) * (base > 0.38 ? 10 : base > 0.13 ? 6 : 2)
    const sides = base > 0.38 ? 64 : base > 0.13 ? 24 : 7
    const { normals, binormals } = curve.computeFrenetFrames(segments, false)
    const phase = random() * tau
    const grain = Array.from({ length: sides }, () => random())
    let previous: Vector3[] = []
    for (let i = 0; i <= segments; i++) {
      const t = i / segments
      const center = curve.getPointAt(t)
      const radius = tip + (base - tip) * (1 - t) ** 1.45
      const ring: Vector3[] = []
      for (let j = 0; j <= sides; j++) {
        const groove = Math.sin(t * 16 + phase + j * 0.29) * 0.045 + Math.sin(t * 8 - j * 0.44) * 0.085
        const theta = (tau * j) / sides + 0.48 * Math.sin(t * 5 + phase) + t * 0.54 + groove
        const outward = normals[i]
          .clone()
          .multiplyScalar(Math.cos(theta))
          .addScaledVector(binormals[i], Math.sin(theta))
        const line = grain[j % sides]
        const flute =
          0.085 * Math.sin((j * tau * 6) / sides + t * 3) + 0.045 * Math.cos(t * 17 + j) + 0.09 * line
        ring.push(center.clone().addScaledVector(outward, radius * (1 + flute)))
        if (i === 0 || j === 0) continue
        const brightness = Math.max(0, outward.dot(light))
        const tone = ink
          .clone()
          .lerp(wood, 0.22 + 0.33 * line + 0.54 * brightness + 0.09 * Math.cos(t * 23 + j * 0.83))
        if (brightness > 0.47) tone.lerp(pale, (brightness - 0.47) * line * 0.75)
        if (line < 0.13 || j % 7 === 0) tone.lerp(ink, 0.68)
        triangle(previous[j - 1], ring[j - 1], ring[j], tone)
        triangle(previous[j - 1], ring[j], previous[j], tone)
        // Short, tapering gouges break up smooth facets on the large limbs.
        if (base > 0.2 && Math.cos(i * 0.53 + j * 2.71) < 0.54) {
          const at = (row: Vector3[], f: number) =>
            row[j - 1].clone().lerp(row[j], f).addScaledVector(outward, 0.004)
          const start = 0.43 + 0.23 * Math.sin(j * 7 + i * 0.43)
          const cut = j % 3 ? ink : pale.clone().lerp(wood, 0.5)
          triangle(at(previous, start), at(ring, start + 0.095), at(ring, start - 0.055), cut)
        }
      }
      previous = ring
    }
    return curve
  }

  // Fold each leaf along the midrib. Each spray is a shallow, irregular
  // volume with sunlit upper leaves and a darker underside.
  const leaves = ['#0e2e23', '#193e30', '#275239', '#39653e', '#4e8046', '#709a50', '#94b45b', '#bfd379'].map(
    (c) => new Color(c),
  )
  function spray(center: Vector3, size: number) {
    const tilt = jitter() * 0.32
    const sun = jitter() * 0.9 + (center.y - 5) * 0.45
    for (let i = 0; i < 360; i++) {
      const azimuth = random() * tau
      const elevation = jitter()
      const distance = size * Math.sqrt(random()) * (1 + 0.18 * Math.cos(azimuth * 5))
      const r = distance * Math.sqrt(1 - elevation ** 2)
      const x = Math.cos(azimuth) * r
      const y = elevation * distance * 0.56
      const z = Math.sin(azimuth) * r * 0.86
      const start = center.clone().add(new Vector3(x, y + x * tilt, z))
      const value = Math.round(3.6 + sun + jitter() * 1.46 + (y * 4.3 - x * 0.7) / size)
      const pigment = leaves[Math.min(7, Math.max(0, value))]
      const length = 0.08 + random() * 0.16
      const angle = azimuth + jitter() * 1.3
      const along = new Vector3(Math.cos(angle), jitter() * 0.74 - 0.24, Math.sin(angle)).multiplyScalar(
        length,
      )
      const across = new Vector3(-Math.sin(angle), 0.5 + jitter(), Math.cos(angle)).multiplyScalar(
        length * 0.29,
      )
      const mid = start.clone().addScaledVector(along, 0.48)
      const tip = start.clone().add(along)
      triangle(start, mid.clone().add(across), tip, pigment)
      triangle(start, tip, mid.sub(across), pigment.clone().multiplyScalar(0.71))
    }
  }

  const trunk = limb(
    [
      [0, -0.24, 0],
      [-0.16, 0.56, 0],
      [0.04, 1.34, 0.07],
      [-0.18, 2.14, 0],
      [-0.02, 2.9, -0.12],
      [0.47, 3.75, 0.12],
      [0.21, 4.46, 0],
      [0.72, 5.23, -0.29],
      [0.54, 6.04, -0.2],
    ].map((p) => vec(p as Point)),
    0.91,
    0.06,
  )
  // Exposed buttress roots & fine roots splaying into the grass.
  for (let i = 0; i < 13; i++) {
    const theta = (i * tau) / 13 + jitter() * 0.15
    const root = (r: number, h: number, turn: number) =>
      new Vector3(Math.cos(theta + turn) * r, h, Math.sin(theta + turn) * r)
    limb(
      [
        trunk.getPointAt(0.23 + random() * 0.12),
        root(0.47, 0.57, 0.04),
        root(1, 0.18, 0.18),
        root(1.54, 0.045, 0),
        root(1.8 + random() * 0.7, -0.07, 0.24),
      ],
      0.31 + random() * 0.18,
      0.018,
    )
  }

  // Deliberately unequal, spreading limbs and a broken crown.
  const boughs: Point[][] = [
    [
      [-0.14, 1.56, 0],
      [-0.74, 2.43, 0.12],
      [-1.9, 2.9, 0.24],
      [-2.85, 3.09, 0.49],
      [-3.62, 3.76, 0.6],
      [-4.17, 3.96, 0.58],
    ],
    [
      [-0.08, 1.92, 0],
      [0.76, 2.6, 0.08],
      [1.26, 3.38, 0.26],
      [2.46, 3.61, 0.1],
      [3.17, 4.14, 0.34],
      [4.1, 4.46, 0.4],
    ],
    [
      [0, 2.6, 0],
      [-0.87, 3.36, -0.05],
      [-1.07, 4.29, -0.65],
      [-1.92, 4.9, -1.12],
      [-2.4, 5.66, -1.09],
    ],
    [
      [0.4, 3.68, 0.08],
      [1.37, 4.24, -0.49],
      [1.66, 5.07, -0.76],
      [2.52, 5.6, -0.65],
    ],
    [
      [-0.2, 2.33, 0],
      [-0.28, 2.94, -1.35],
      [-0.83, 3.52, -2.18],
      [-1.65, 4.14, -2.73],
    ],
    [
      [0, 2.9, 0],
      [0.45, 3.32, 1.09],
      [1.13, 3.83, 1.53],
      [1.83, 4.16, 2.25],
    ],
    [
      [0.31, 3.53, 0],
      [-0.38, 4.17, 0.74],
      [-1, 4.53, 1.6],
      [-1.87, 4.72, 1.88],
    ],
    [
      [0.15, 4.34, 0],
      [-0.36, 5.1, 0.35],
      [-0.23, 5.79, 0.62],
      [-0.86, 6.16, 0.47],
    ],
    [
      [0.48, 3.82, 0],
      [1.14, 3.94, -1.37],
      [2.17, 4.31, -2.2],
      [2.84, 4.49, -2.8],
    ],
  ]
  const branches = boughs.map((points, index) => {
    const curve = limb(points.map(vec), index < 2 ? 0.44 : 0.29, 0.032)
    const count = index < 2 ? 7 : 4
    for (let j = 0; j < count; j++) {
      const t = 0.27 + (0.69 * j) / (count - 1)
      const start = curve.getPointAt(t)
      const a = index * 1.8 + j * 2.49
      const direction = new Vector3(Math.cos(a), 0.52 + random() * 0.8, Math.sin(a))
      const end = start.clone().addScaledVector(direction, 0.7 + random() * 0.5)
      const elbow = start.clone().lerp(end, 0.54)
      elbow.y += jitter() * 0.25
      limb([start, elbow, end], 0.098, 0.014)
      for (let k = 0; k < 3; k++) {
        const offset = new Vector3(jitter() * 0.62, random() * 0.54, jitter() * 0.52)
        const tip = end.clone().add(offset)
        limb([elbow, end, tip], 0.035, 0.005)
        if (!k || random() < 0.22) spray(tip, 0.58 + random() * 0.48)
      }
    }
    spray(curve.getPointAt(1), 0.81)
    return curve
  })
  spray(trunk.getPointAt(1), 1.08)

  const grass = ['#213a29', '#385236', '#5f773b', '#a0a955', '#c6be6e'].map((c) => new Color(c))
  for (let i = 0; i < 2900; i++) {
    const theta = random() * tau
    const distance = 0.65 + random() * 4.75
    const x = distance * Math.cos(theta),
      z = distance * Math.sin(theta) * 0.69
    const h = (0.035 + random() ** 3 * 0.29) * (1 - distance * 0.1)
    const p = new Vector3(x, -0.045 - distance ** 2 * 0.01, z)
    const blade = pick(grass)
    triangle(
      p,
      p.clone().add(new Vector3(0.02, 0, 0.017)),
      p.clone().add(new Vector3(jitter() * 0.14, h, 0)),
      blade,
    )
  }
  // Little amber and russet caps cluster along the exposed roots.
  const russet = new Color('#a9411d')
  const cream = new Color('#ffe4a6')
  function mushroom(x: number, z: number, h: number) {
    const stem = new Vector3(x, -0.04, z)
    const crown = new Vector3(x + h * 0.13, h, z)
    const edge = (a: number) =>
      crown.clone().add(new Vector3(Math.cos(a) * h * 0.46, -h * 0.36, Math.sin(a) * h * 0.46))
    const stalk = (a: number) =>
      stem.clone().add(new Vector3(Math.cos(a) * h * 0.1, 0, Math.sin(a) * h * 0.1))
    for (let j = 0; j < 10; j++) {
      const a = (j * tau) / 10,
        b = ((j + 1) * tau) / 10
      const shade = 0.68 + 0.32 * Math.sin(a)
      triangle(stalk(a), stalk(b), crown, cream.clone().multiplyScalar(shade))
      triangle(crown, edge(a), edge(b), russet.clone().lerp(pale, 0.15 * (1 - Math.cos(a))))
      triangle(edge(a), edge(b), crown.clone().add(new Vector3(0, -h * 0.42, 0)), cream)
    }
  }
  for (const [x, z] of [
    [-1.55, 1.06],
    [1.35, 1.25],
    [2.2, -0.54],
    [-0.87, 2.07],
  ]) {
    mushroom(x, z, 0.34)
    mushroom(x + 0.18, z + 0.14, 0.21)
    mushroom(x - 0.22, z + 0.06, 0.16)
  }

  // A foreshortened bough reaches out in front of the trunk. All three
  // suspension points come from the curves used to sweep the wood.
  const front = limb(
    [
      new Vector3(-0.74, 2.42, 0.1),
      new Vector3(-0.94, 2.76, 0.71),
      new Vector3(-0.44, 3.08, 1.16),
      new Vector3(0.02, 3.16, 1.54),
      new Vector3(0.39, 3.47, 1.74),
    ],
    0.155,
    0.034,
  )
  limb([front.getPointAt(0.68), new Vector3(-0.19, 3.49, 1.78), new Vector3(-0.46, 3.68, 1.91)], 0.06, 0.007)
  spray(front.getPointAt(1), 0.47)

  function anchors(halfWidth: number) {
    // On narrow screens, hang each light further in on the same limb.
    const reach = Math.min(3.45, halfWidth * 0.53)
    const outer = branches.slice(0, 2).map((branch) => {
      let start = 0,
        end = 1
      for (let i = 0; i < 12; i++) {
        const t = (start + end) / 2
        if (Math.abs(branch.getPointAt(t).x) < reach) start = t
        else end = t
      }
      return branch.getPointAt(start)
    })
    return [...outer, front.getPointAt(0.8)]
  }

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  const oak = new Group()
  oak.add(new Mesh(geometry, new MeshBasicMaterial({ vertexColors: true, side: DoubleSide })))
  return { oak, anchors }
}
