import { cottage } from './cottage'

// Adapted from valley-v1.html. Keep the seeded drawing order stable across visits.
// All markup here comes from the drawing primitives, with no editorial or user input.
type Contour = (x: number) => number
export function engrave(svg: SVGSVGElement, compact: boolean, home: boolean) {
  const W = compact ? 660 : 1200,
    H = compact ? 1180 : 810,
    sx = W / 1200
  let seed = 465
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647,
    f = (x: number) => Math.round(x * 10) / 10,
    P = (x: number, y: number) => f(x) + ' ' + f(y),
    C = (x: number, y: number) => P(x * sx, y)
  const ink = 'var(--ink)',
    paper = 'var(--paper)',
    wash = 'var(--wash)',
    gold = 'var(--gold)',
    tone = 'var(--tone)'
  const path = (d: string, c: string, a = '') => '<path fill="' + c + '" d="' + d + '" ' + a + '/>',
    line = (d: string, w = 1, o = 1, c = ink) =>
      path(
        d,
        'none',
        'stroke="' +
          c +
          '" stroke-width="' +
          w +
          '" opacity="' +
          o +
          '" stroke-linecap="round" stroke-linejoin="round"',
      ),
    g = (s: string, atts = '') => '<g ' + atts + '>' + s + '</g>',
    u = (x: string) => 'url(#' + x + ')'
  let defs =
    '<radialGradient id="mist"><stop stop-color="' +
    paper +
    '" stop-opacity="1"/><stop offset=".42" stop-color="' +
    paper +
    '" stop-opacity=".84"/><stop offset="1" stop-color="' +
    paper +
    '" stop-opacity="0"/></radialGradient>'
  defs +=
    '<pattern id="dot" width="4.9" height="4.9" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><circle cx="2.4" cy="2.4" r="1.08" fill="#845321"/></pattern><pattern id="print" width="5.6" height="5.6" patternUnits="userSpaceOnUse" patternTransform="rotate(-20)"><circle cx="2.8" cy="2.8" r="1.24" fill="#bc711e"/></pattern>'
  function fog(x: number, y: number, rx: number, ry: number, a: number) {
    return (
      '<ellipse cx="' +
      f(sx * x) +
      '" cy="' +
      y +
      '" rx="' +
      f(rx * sx) +
      '" ry="' +
      ry +
      '" opacity="' +
      a +
      '" fill="url(#mist)"/>'
    )
  }
  function clip(id: string, d: string, shapes: string) {
    defs += '<clipPath id="' + id + '">' + path(d, 'black') + '</clipPath>'
    return g(shapes, 'clip-path="' + u(id) + '"')
  }
  const rough = (x: number, k: number) =>
    Math.sin(x * 0.097 + k) * 3 +
    Math.cos(x * 0.29 + k) * 1.5 +
    Math.sin(x * 0.66) * 0.8 +
    Math.sin(0.035 * x + k) * 2
  function mountains(control: number[][], id: string, layer: number, opa: number) {
    let top = [],
      face = '',
      shadow = '',
      ridge = '',
      cross = '',
      dash = ''
    let noise = (x: number) => rough(x, layer) * (0.92 - 0.13 * layer) + Math.sin(x * 1.82) * 0.9

    for (let i = 1; i < control.length; i++) {
      let [x0, y0] = control[i - 1],
        [x1, y1] = control[i],
        slope = (y1 - y0) / (x1 - x0)
      let flank = x0 < 600 ? 1 : -1,
        shade = slope * flank < 0.44
      let startY = (x: number) => y0 + (x - x0) * slope + noise(x)
      for (let x = x0; x < x1; x += 1.55) {
        let y = startY(x)
        top.push(C(x, y))
        if (r() > 0.6) dash += 'M' + C(x, y + 3 + r() * 2) + 'l' + P(4 * sx, slope * 3.6)
      }
      r() // Preserve the original random sequence for the hatching.
      for (let x = x0; x < x1;) {
        let t = (x - x0) / (x1 - x0),
          y = startY(x),
          size =
            (0.72 + 0.28 * Math.sin(Math.PI * t)) *
            (0.75 + 0.21 * Math.cos(x * 0.071) + 0.1 * Math.sin(x * 0.159)) *
            (layer === 0 ? 1 : 0.85)
        let len = (shade ? 201 : 137) * size * (0.69 + r() * 0.68) + r() * 9
        let ang = -(0.49 + Math.sin(x * 0.035 + layer) * 0.21) * flank + 0.23 * (t - 0.5)
        let q = (k: number, j = 0) =>
          C(
            x +
              ang * k +
              Math.sin(k * 0.127 + x * 0.03) * 1.97 +
              flank * 3 * Math.sin(k * 0.048 + x * 0.04) +
              flank * k * k * 0.0015 +
              j,
            y + k + 0.67 * Math.sin(k * 0.44 + x * 0.17),
          )
        let at = shade ? r() * 5 : 2 + r() * 25
        for (let k = at; k < len;) {
          let end = Math.min(len, k + 4 + r() * 16)
          let d = 'M' + q(k) + 'Q' + q((k + end) / 2, r() * 2 - 1) + ' ' + q(end)
          if (shade) shadow += d
          else face += d
          k = end + 1 + r() * (shade ? 4 : 8)
        }
        if (shade && len > 31 && r() < 0.47) {
          for (let j = 9 + r() * 8; j < len * 0.47; j += 4 + r() * 3)
            cross += 'M' + q(j, -4) + 'l' + P(7 * sx, flank * 2.5)
        }
        if (t < 0.1 && len > 24)
          ridge += 'M' + q(0) + 'L' + q(len * 0.24, -1) + ' ' + q(len * 0.49, 1) + ' ' + q(len * 0.63)
        x += ((shade ? 2.55 : 3.65) * (0.78 + r() * 0.46)) / (compact ? 0.8 : 1)
      }
    }
    let sky = 'M' + top.join('L'),
      d = sky + 'V850H-9Z'
    let lines =
      line(shadow, 1.12, 0.85) +
      line(face, 0.89, 0.67) +
      line(cross, 0.8, 0.65) +
      line(ridge, 1.32, 0.84) +
      line(dash, 0.81, 0.74)
    let pinnacles =
      path(d, paper) +
      path(d, wash, 'opacity=".42"') +
      path(d, u('dot'), 'opacity=".7"') +
      clip(id, d, lines) +
      line(sky, 1.38, 0.97)
    return g(pinnacles, 'opacity="' + opa * 0.82 + '"')
  }
  function firSymbol(k: number) {
    let b = '',
      silhouette = '',
      gleam = '',
      detail = '',
      trunk = 'M-1.15 0L-.42 -98L.28 -100L1 0Z',
      w = 13 + r() * 10
    for (let j = 0; j < 24; j++) {
      let y = -99 + j * 3.45,
        scale = (0.065 + Math.pow(j / 24, 0.94)) * (0.87 + 0.14 * Math.cos(j * 1.34 + k))
      for (let side of [-1, 1]) {
        let x = side * w * scale * (0.7 + r() * 0.58),
          a = y + r() * 2.2,
          h = 2 + scale * 11
        // At ridge scale the individual needles are subpixel. Keep the
        // outline from the same branch tips, preserving the seeded drawing.
        if (j % 2 === 1)
          silhouette += 'M' + P(0, a - 4) + 'L' + P(x, a + h) + 'L' + P(0, a + h * .67) + 'Z'
        b +=
          'M' +
          P(0, a) +
          'q' +
          P(0.23 * x, h * 0.51) +
          ' ' +
          P(0.55 * x, h * 0.57) +
          'l' +
          P(-x * 0.15, 0.05 * h) +
          'Q' +
          P(0.72 * x, h + a) +
          ' ' +
          P(x, a + 0.87 * h) +
          'l' +
          P(-x * 0.13, 0.18 * h) +
          'l' +
          P(x * 0.06, 0.1 * h) +
          'L' +
          P(0.57 * x, a + 0.96 * h) +
          'l' +
          P(x * 0.09, 0.16 * h) +
          'L' +
          P(0, a + h * 0.82) +
          'Z'
        if (j > 6) {
          gleam += 'M' + P(0, a + h * 0.28) + 'q' + P(x * 0.35, h * 0.49) + ' ' + P(x * 0.74, h * 0.58)
          detail +=
            'M' +
            P(x * 0.5, a + h * 0.64) +
            'l' +
            P(0.18 * x, 2.5) +
            'M' +
            P(x * 0.78, a + h * 0.9) +
            'l' +
            P(0.16 * x, 2.2)
        }
      }
    }
    return g(path(trunk + silhouette, 'currentColor', 'opacity=".86"'), 'id="fir' + k + '"') + g(
      path(trunk + b, 'currentColor') +
        line(detail, 0.68, 0.95, 'currentColor') +
        line(gleam, 0.76, 0.8, paper) +
        line('M.3 -4L.08 -52', 0.53, 0.68, paper),
      'id="spruce' + k + '"',
    )
  }
  for (let i = 0; i < 5; i++) defs += firSymbol(i)
  function tree(x: number, y: number, h: number, c = ink) {
    return (
      (h < 40 ? '<use href="#fir' : '<use href="#spruce') +
      Math.floor(r() * 5) +
      '" color="' +
      c +
      '" transform="translate(' +
      C(x, y) +
      ') rotate(' +
      f(r() * 5 - 2.5) +
      ') scale(' +
      (h / 100).toFixed(3) +
      ')"/>'
    )
  }
  function terrain(fn: Contour, step = 4) {
    let a = []
    for (let x = -9; x < 1211; x += step) a.push(C(x, fn(x)))
    return 'M' + a.join('L')
  }
  function spine(fn: Contour, col: string, h: number, space: number) {
    let a = terrain(fn) + 'V860H-6Z',
      s = ''
    for (let x = -4; x <= 1205; x += (space * (0.43 + r())) / sx)
      s += tree(
        x,
        fn(x) + 2,
        h * (0.3 + r() * 0.87) * (0.85 + 0.15 * Math.sin(x * 0.064) + 0.1 * Math.sin(x * 0.16)),
        col,
      )
    return path(a, paper) + path(a, col, 'opacity=".25"') + s
  }
  const distant = mountains(
    [
      [-8, 222],
      [26, 198],
      [45, 202],
      [94, 151],
      [111, 172],
      [128, 170],
      [146, 214],
      [163, 206],
      [203, 279],
      [225, 292],
      [250, 346],
      [292, 358],
      [326, 409],
      [342, 401],
      [404, 478],
      [439, 467],
      [471, 501],
      [519, 482],
      [560, 520],
      [593, 498],
      [662, 527],
      [706, 491],
      [744, 500],
      [807, 426],
      [839, 434],
      [895, 370],
      [937, 353],
      [977, 292],
      [1003, 280],
      [1046, 208],
      [1062, 218],
      [1116, 142],
      [1146, 175],
      [1173, 169],
      [1210, 215],
    ],
    'far',
    0,
    0.46,
  )
  const middle = mountains(
    [
      [-8, 278],
      [26, 320],
      [80, 326],
      [112, 364],
      [164, 371],
      [185, 392],
      [212, 390],
      [247, 417],
      [315, 449],
      [330, 462],
      [381, 476],
      [478, 543],
      [514, 541],
      [581, 567],
      [658, 566],
      [694, 547],
      [790, 510],
      [859, 478],
      [895, 471],
      [966, 402],
      [1001, 399],
      [1036, 356],
      [1071, 351],
      [1123, 287],
      [1168, 299],
      [1210, 246],
    ],
    'mid',
    1,
    0.59,
  )
  let hills = fog(575, 523, 512, 149, 0.96) + fog(118, 411, 260, 122, 0.63) + fog(1074, 414, 300, 101, 0.65)
  let ridge1: Contour = (x) =>
      586 - 185 * (Math.abs(x - 622) / 620) ** 1.66 + 12 * Math.sin(x / 46) + 3 * Math.sin(x / 11),
    ridge2: Contour = (x) =>
      625 - 141 * (Math.abs(x - 561) / 622) ** 1.48 + 12 * Math.sin(x / 85) + 4 * Math.sin(x / 38)
  hills +=
    g(spine(ridge1, ink, 24, 3.7), 'opacity=".4"') +
    fog(322, 540, 592, 92, 0.93) +
    fog(1049, 509, 409, 89, 0.95) +
    g(spine(ridge2, ink, 44, 5), 'opacity=".61"') +
    fog(586, 614, 815, 119, 1)
  hills += g(
    fog(254, 554, 472, 55, 0.79) + fog(989, 548, 516, 58, 0.82) + fog(530, 622, 650, 64, 0.8),
    'class="fog"',
  )
  const horizon: Contour = (x) => 618 + 14 * Math.sin(x / 186 - 0.37) + 4 * Math.sin(x / 97),
    b: Contour = (x) => 666 + 23 * Math.cos(x / 201 + 0.53) + 5 * Math.sin(x / 93),
    c: Contour = (x) => 722 + 25 * Math.sin(x / 200 - 1.72) + 9 * Math.cos(x / 113)
  const meadowEdge = (fn: Contour, x: number) => fn(x) + 0.6 * Math.sin(x)
  function meadow(fn: Contour, col: string, id: string, depth: number, opa: number) {
    let top = terrain((x) => meadowEdge(fn, x)),
      d = top + 'V1310H-6Z',
      contours = '',
      marks = '',
      dark = ''
    for (let k = 3; k < depth; k += 2.6 + r() * 2.2) {
      let start = -20
      while (start < 1208) {
        let length = r() * 52 + 6,
          dx = r() * 26
        let y: Contour = (x) => fn(x - k * 0.83) + k + 0.7 * Math.sin(x / 15 + k * 0.24)
        let startX = start + dx,
          endX = startX + length
        let s = 'M' + C(startX, y(startX))
        for (let x = startX + 6; x < endX; x += 6) s += 'L' + C(x, y(x))
        if (r() > 0.53) contours += s
        else if (r() > 0.52) dark += s
        start = endX
      }
    }
    for (let j = 0; j < depth * 6; j++) {
      let x = r() * 1200,
        y = fn(x) + r() * depth,
        l = r() * 5 + 0.5
      marks += 'M' + C(x, y) + 'l' + P(l * 0.68, -l * 0.32)
      if (j % 3 === 0) marks += 'm' + P(-l * 0.74, 0.26 * l) + 'l' + P(-l * 0.22, -l * 0.57)
    }
    return (
      path(d, paper) +
      path(d, col) +
      path(d, u('print'), 'opacity=".42"') +
      line(top, 0.98, 0.63) +
      clip(id, d, line(contours, 0.96, opa * 0.8) + line(dark, 0.78, opa * 0.66) + line(marks, 0.92, opa))
    )
  }
  let field =
    meadow(horizon, wash, 'h1', 100, 0.43) + meadow(b, gold, 'h2', 132, 0.54) + meadow(c, tone, 'h3', 142, 0.64)
  function road() {
    let knots = [
        // Both sides meet at a sampled vertex on the far meadow.
        [575, meadowEdge(horizon, 575), 0],
        [642, 636, 4],
        [683, 649, 7],
        [639, 661, 10],
        [522, 676, 16],
        [484, 689, 18],
        [538, 703, 21],
        [676, 728, 27],
        [700, 748, 36],
        [631, 771, 50],
        [485, 819, 86],
        [455, 862, 86],
        [548, 919, 72],
        [659, 968, 55],
        [compact ? 615 : 706, 1078, 42],
        [compact ? 704 : 792, 1141, 32],
        [868, 1147, 22],
        [907, 1126, 16],
      ],
      pts: number[][] = []
    for (let i = 0; i < knots.length - 1; i++) {
      let m = knots[Math.max(i - 1, 0)],
        o = knots[i],
        e = knots[i + 1],
        u = knots[Math.min(i + 2, knots.length - 1)]
      for (let j = 0; j < 23; j++) {
        let t = j / 23,
          [x, y, w] = o.map(
            (v, k) =>
              v +
              0.5 *
                ((e[k] - m[k]) * t +
                  (2 * m[k] - 5 * v + 4 * e[k] - u[k]) * t * t +
                  (3 * (v - e[k]) + u[k] - m[k]) * t * t * t),
          )
        pts.push([x * sx, y, w * (compact ? 0.74 : 1)])
      }
    }
    function edge(side: number) {
      return pts.map(([x, y, w], i) => {
        let pre = pts[Math.max(i - 1, 0)],
          post = pts[Math.min(i + 1, pts.length - 1)],
          dx = post[0] - pre[0],
          dy = post[1] - pre[1],
          l = Math.hypot(dx, dy * 4.2),
          t = w * (side + 0.044 * (r() - 0.5))
        return P(x + (t * 4.2 * dy) / l, y - (t * dx) / (4.2 * l))
      })
    }
    let l = edge(-0.5),
      h = edge(0.5),
      d = 'M' + l.join('L') + 'L' + h.slice().reverse().join('L') + 'Z',
      s = ''
    for (let j = 0; j < 110; j++) {
      let [x, y, w] = pts[Math.floor(pts.length * r())]
      s += 'M' + P(x + (r() - 0.5) * w, y) + 'l' + P(w * r() * 0.23, 0.55 - r())
    }
    return (
      path(d, paper) +
      line('M' + l.join('L') + 'M' + h.join('L'), 1.23, 0.89) +
      line('M' + edge(-0.38).join('L'), 0.93, 0.57) +
      line('M' + edge(0.28).join('L'), 0.85, 0.46) +
      clip('road', d, line(s, 0.84, 0.72))
    )
  }
  const pathToHouse = road()
  function trees(from: number, to: number, fn: Contour, high: number, toLeft: boolean) {
    let s = ''
    for (let i = from; i < to; i += ((r() * 0.85 + 0.46) * 5.8) / sx) {
      let x = toLeft ? 1 - (i - from) / (to - from) : (i - from) / (to - from),
        h = high * (0.1 + 0.9 * x ** 0.74) * (0.9 + 0.16 * Math.sin(i * 0.05)) * (0.47 + r() * 0.71)
      s += tree(i, fn(i) + r() * 4, h)
    }
    return s
  }
  field +=
    trees(-5, 484, (x) => 633 + 0.128 * (484 - x) + 5 * Math.sin(x / 33), 119, true) +
    trees(711, 1210, (x) => 628 + 0.15 * (x - 711) + 5 * Math.sin(x / 38), 122, false)
  const edge: Contour = (x) => 865 - 164 * (Math.abs(x - 590) / 610) ** 2.42 + 6 * Math.sin(x / 46)
  let front = trees(-6, 222, edge, 157, true) + trees(938, 1208, edge, 148, false)
  let tufts = '',
    seedheads = '',
    light = ''
  for (let j = 0; j < 3250; j++) {
    let x = r() * 1200,
      y = edge(x) + r() * 105
    if (y > 837) continue
    let dx = r() * 14 - 7,
      h = r() * 18 + 4,
      mark = 'M' + C(x, y) + 'q' + P(dx * 0.26, -0.71 * h) + ' ' + P(dx, -h)
    if (j % 4 === 0) light += mark
    else tufts += mark
    if (j % 13 === 0) {
      seedheads += mark + 'l-1 -3 2 -3 1 4Z'
    }
  }
  const fd = terrain(edge) + 'V1310H-5Z'
  front +=
    path(fd, paper) +
    path(fd, tone) +
    line(tufts, 1.32, 0.9) +
    line(seedheads, 1.18, 0.91) +
    line(light, 0.92, 0.92, paper)
  function cap(x: number, y: number, z: number, rot: number) {
    let m =
      path(
        'M-2 -19Q-1 -9 -5 -2Q-1 2 5 -2Q2 -13 3 -19Z',
        paper,
        'stroke="' + ink + '" stroke-width="1.25"',
      ) +
      line('M1 -15L2 -4M-1 -7L-2 -3', 0.9) +
      path('M-16 -17Q0 -10 16 -17Q0 -25 -16 -17Z', paper, 'stroke="' + ink + '"') +
      path(
        'M-16 -17Q-2 -46 16 -17Q3 -19 -16 -17Z',
        'var(--cap)',
        'stroke="' + ink + '" stroke-width="1.35"',
      ) +
      line('M-11 -20Q-7 -27 -1 -28M-6 -21l3 -1M2 -25l3 1M8 -21l1 -.2', 1.6, 1, paper)
    return g(m, 'transform="translate(' + P(x, y) + ') rotate(' + rot + ') scale(' + z + ')"')
  }
  let bx = 1076 * sx,
    by = edge(1076) + 11
  front += cap(bx, by, 1.11, 7) + cap(bx - 19, by + 5, 0.7, -12) + cap(bx + 17, by + 3, 0.52, 12)
  // Continue the same ground plane past the first viewport. Fade to the paper
  // behind the cottage without masking and repainting the entire meadow.
  const extension = home ? (compact ? 880 : 560) : 0
  svg.setAttribute('viewBox', `0 0 ${W} ${H + extension}`)
  svg.style.height = `${100 * (H + extension) / H}%`
  let foreground = front + pathToHouse
  if (home) {
    defs += `<linearGradient id="field-fade" gradientUnits="userSpaceOnUse" x1="0" y1="786" x2="0" y2="1310">
      <stop stop-color="${paper}" stop-opacity="0"/><stop offset="1" stop-color="${paper}"/>
      </linearGradient>`
    let grass = ''
    for (let i = 0; i < 2200; i++) {
      grass += 'M' + C(r() * 1200, 779 + r() * 520) + 'l' + P((10 + r() * 44) * sx, r() * 3 - 1.5)
    }
    foreground = field + front + line(grass, .78, .27) + pathToHouse
    foreground += '<rect x="-20" y="786" width="1240" height="560" fill="url(#field-fade)"/>'
    foreground += g(cottage(), `transform="translate(${C(907,1126)}) scale(${compact ? .95 : 1.14})"`)
    field = ''
  }
  svg.innerHTML =
    '<defs>' + defs + '</defs>' +
    [distant, middle, hills, field, foreground].map((s, i) => g(s, 'data-layer="' + i + '"')).join('')
}
