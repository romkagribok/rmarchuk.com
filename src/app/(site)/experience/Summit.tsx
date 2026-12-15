type Point = [number, number]

// Displace each segment normal to its slope. Endpoints stay fixed, so two
// neighbouring faces meet on the same ridge, even after subdivision.
function ridge(points: Point[], amplitude: number) {
  const result = [points[0]]
  function split(a: Point, b: Point) {
    const dx = b[0] - a[0], dy = b[1] - a[1]
    if (Math.hypot(dx, dy) < 6) {
      result.push(b)
      return
    }
    const wave = Math.sin((a[0] + b[0]) * .22 + (a[1] + b[1]) * .71)
    const offset = amplitude * wave
    const mid: Point = [(a[0] + b[0]) / 2 - offset * dy, (a[1] + b[1]) / 2 + offset * dx]
    split(a, mid)
    split(mid, b)
  }
  for (let i = 1; i < points.length; i++) split(points[i - 1], points[i])
  return result.map(([x, y]) => Math.round(x) + ' ' + Math.round(y)).join('L')
}

// The notch left of the summit and the two right shoulders repeat the
// silhouette of the distant peak in the valley engraving.
const skyline: Point[] = [
  [-30, 839], [98, 754], [192, 651], [251, 629], [317, 532], [364, 548],
  [458, 482], [519, 396], [565, 362], [601, 387], [671, 298], [720, 240],
  [787, 315], [848, 300], [946, 405], [1036, 499], [1099, 482], [1164, 568],
  [1207, 612], [1264, 595], [1334, 708], [1470, 801],
]
const crest = 'M' + ridge(skyline, .105)
const mountain = crest + 'V1100H-30Z'
// The turns at (632, 375) and (825, 510) carry the two previous roles.
// The final bend runs under the first bank of clouds at the viewport edge.
const trail = [
  'M720 240C714 260 752 273 742 286S681 303 694 314S784 327 762 340',
  'S632 356 632 375C632 395 770 412 745 428S650 446 676 460',
  'S825 486 825 510C825 538 631 557 667 576S811 608 769 636S615 676 654 710',
].join('')

// Each spur fans out from its apex. Broken, near-parallel cuts follow the
// folds of the rock, with more ink on the face turned away from the sun.
function spur([x, y]: Point, left: number, bottom: number, right: number, strength: number) {
  const foot = (left + right) / 2
  const middle = ridge([[x, y], [(x + foot) / 2 + 14, y + (bottom - y) * .46], [foot, bottom]], .09)
  let cuts = ''
  for (let i = 0; i < (right - left) / 3; i++) {
    const end = left + i * 3
    const start = .03 + .34 * Math.abs(Math.sin(i * 14 + y))
    const length = .66 + .25 * Math.sin(i * 2 + x) + .07 * Math.sin(i * .41)
    function point(t: number) {
      const bend = 13 * Math.sin(t * Math.PI) + 4 * Math.sin(t * 22 + i / 7)
      return Math.round(x + (end - x) * t + bend) + ' ' + Math.round(y + (bottom - y) * t)
    }
    cuts += 'M' + point(start) + 'L' + point(start + .13) + ' ' + point(length)
  }
  return (
    <g opacity={strength}>
      <path d={'M' + middle + 'L' + left + ' ' + bottom + 'Z'} stroke="none" fill="#637a8c" opacity=".25" />
      <path d={'M' + middle + 'L' + right + ' ' + bottom + 'Z'} stroke="none" fill="url(#rock-cuts)" />
      <path d={'M' + middle} strokeWidth="1.8" />
      <path d={cuts} strokeWidth="1.05" strokeDasharray="23 3 8 2 5 4" />
    </g>
  )
}

function horizon(height: number, phase: number) {
  const points: Point[] = []
  for (let x = -15; x < 1510; x += 65) {
    const y = height + 46 * Math.sin(x / 57 + phase) + 71 * Math.cos(x / 153 + phase)
    points.push([x, y])
  }
  return 'M' + ridge(points, .17) + 'V1000H-15Z'
}

function cloudBank(y: number, phase: number) {
  const edge = (x: number) => y + 29 * Math.sin(x / 154 + phase) + 13 * Math.cos(x / 47 + phase)
  let curls = 'M-50 ' + edge(-50), wisps = ''
  for (let x = -50; x < 1480;) {
    const span = 34 + Math.round(68 * Math.abs(Math.sin(x * 7)))
    const rise = 8 + 24 * Math.abs(Math.sin(x * 2))
    curls += `C${x + 6} ${Math.round(edge(x) - rise)} ${x + span - 14} ${Math.round(edge(x + span) - rise)} ${x + span} ${Math.round(edge(x + span))}`
    for (let i = 0; i < 6; i++) {
      const start = x + Math.round(19 * Math.sin(i * 8 + x))
      wisps += 'M' + start + ' ' + Math.round(edge(x) + 4 * i) + 'q24 -4 65 -3'
    }
    x += span
  }
  return (
    <g>
      <path d={curls + 'V1200H-50Z'} fill="url(#cloud-paper)" />
      <path d={curls} fill="none" stroke="#6d9eb6" opacity=".39" />
      <path d={wisps} fill="none" stroke="#4c829d" strokeWidth=".8" opacity=".25" />
    </g>
  )
}

// A separate square viewBox keeps the sun round in portrait and landscape.
export function Sun() {
  return (
    <svg className="summit-sun" viewBox="0 0 200 200" aria-hidden="true">
      <pattern id="sunlight" width="4" height="4" patternUnits="userSpaceOnUse">
        <rect width="4" height="4" fill="#fff7d5" />
        <path d="M0 .5H4" stroke="#f5c681" />
      </pattern>
      <circle cx="100" cy="100" r="100" fill="url(#sunlight)" />
    </svg>
  )
}

export default function Summit() {
  return (
    <svg className="summit" viewBox="0 0 1440 900" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <pattern id="rock-cuts" width="6" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(-32)">
          <path d="M1 0V10M4 2V12" stroke="#4c606f" strokeWidth=".85" />
        </pattern>
        <pattern id="granite" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
          <circle cx="2.5" cy="2.5" r="1" fill="#567489" />
        </pattern>
        <linearGradient id="rock" x2="0" y2="1">
          <stop stopColor="#fdfefe" /><stop offset=".58" stopColor="#becbd4" /><stop offset="1" stopColor="#899cab" />
        </linearGradient>
        <linearGradient id="cloud-paper" x2="0" y2="1">
          <stop stopColor="#ffffff" /><stop offset=".48" stopColor="var(--paper)" />
        </linearGradient>
        <linearGradient id="low-mist" x2="0" y2="1">
          <stop stopColor="var(--paper)" stopOpacity="0" /><stop offset="1" stopColor="var(--paper)" />
        </linearGradient>
        <clipPath id="rock-face"><path d={mountain} /></clipPath>
      </defs>
      <g fill="white" opacity=".65">
        <path d="M165 226Q228 219 302 221Q336 214 367 217Q398 204 432 216L506 221Q535 224 584 225Q371 231 165 226Z" />
        <path d="M850 124Q919 120 957 115Q977 106 1004 112Q1040 98 1089 115L1240 121Q1060 127 850 124Z" />
        <path d="M905 309Q961 298 988 299Q1018 283 1054 294Q1105 269 1167 291L1305 302Q1189 314 905 309Z" />
      </g>
      <g stroke="white" strokeLinecap="round" opacity=".75">
        <path d="M319 233h102m12 0h50m-81 5h130M985 131h171m-235 4h152m-64 184h260m-231 5h55" />
      </g>
      <path d="M458 291q10 -4 17 5q2 -10 14 -12M503 266q8 -2 13 4q2 -7 12 -9M527 294q6 -2 10 4q3 -7 10 -7"
        fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      {[445, 584, 712].map((y, i) => {
        const outline = horizon(y, i + 1)
        return (
          <g key={y} opacity={.26 + i * .12}>
            <path d={outline} fill="#accce2" stroke="#6189a5" strokeWidth="2" />
            <path d={outline} fill="url(#granite)" />
            <rect y={y - 70} width="1440" height="200" fill="url(#low-mist)" />
          </g>
        )
      })}
      <path d={mountain} fill="url(#rock)" />
      <path d={mountain} fill="url(#granite)" opacity=".6" />
      <g clipPath="url(#rock-face)" fill="none" stroke="#334654" strokeLinejoin="round">
        {spur([720, 240], 137, 949, 606, .77)}
        {spur([720, 240], 458, 795, 966, .59)}
        {spur([787, 315], 810, 792, 1177, .61)}
        {spur([848, 300], 1087, 728, 1296, .55)}
        {spur([565, 362], 79, 733, 380, .7)}
        {spur([317, 532], -155, 905, 286, .69)}
        {spur([1099, 482], 1021, 890, 1548, .77)}
        {spur([581, 489], 18, 1010, 527, .64)}
        {spur([832, 542], 825, 1010, 1347, .65)}
        {spur([721, 636], 317, 1070, 918, .67)}
      </g>
      <path d={crest} fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinejoin="round" />
      <g fill="none" strokeLinecap="round">
        <path d={trail} stroke="#364650" strokeWidth="14" />
        <path d={trail} stroke="#fffbf3" strokeWidth="11" />
        <path d={trail} stroke="#b24324" strokeWidth="2.8" strokeDasharray="5 7" />
      </g>
      <path d="M720 240V166" stroke="currentColor" strokeWidth="3" />
      <path d="M720 168C740 157 752 180 777 169L765 183L776 196C751 207 741 184 720 194Z"
        fill="#d8522e" stroke="#78351e" strokeWidth="1.6" />
      <rect y="520" width="1440" height="185" fill="url(#low-mist)" />
      {cloudBank(653, 2)}
      {cloudBank(703, 4)}
      {cloudBank(761, 1)}
      <g opacity=".48">{cloudBank(829, 3)}</g>
    </svg>
  )
}
