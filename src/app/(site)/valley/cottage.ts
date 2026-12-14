// The threshold is the local origin, so the meadow path can meet the door at any scale.
export function cottage(): string {
  return `<g stroke="var(--ink)" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" fill="none">
    <defs>
      <pattern id="cottage-hatch" width="3.3" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
        <path d="M1 0v5" stroke="#51371e" stroke-width=".85" opacity=".64"/>
      </pattern>
      <radialGradient id="hearth">
        <stop stop-color="#fffbd2"/><stop offset=".65" stop-color="#ffda69"/><stop offset="1" stop-color="#ed9337"/>
      </radialGradient>
      <radialGradient id="lamplight">
        <stop stop-color="#ffca49" stop-opacity=".75"/><stop offset="1" stop-color="#ffca49" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="woodsmoke" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="-64">
        <stop stop-color="#84684a" stop-opacity=".63"/>
        <stop offset=".6" stop-color="#977958" stop-opacity=".48"/>
        <stop offset="1" stop-color="#b39474" stop-opacity="0"/>
      </linearGradient>
      <g id="cottage-window">
        <path fill="#965a33" d="M-17 1v-14Q-17-27 0-31Q17-27 17-14V1Z"/>
        <path fill="url(#hearth)" d="M-13 0v-14Q-13-23 0-27Q13-23 13-14V0Z"/>
        <path d="M0-27V0M-13-13H13M-11-20l11 7 11-7M-7-13V0M7-13V0" stroke-width="1.55"/>
        <path fill="#c7925d" d="M-20 0h40l-2 4h-36Z"/>
        <path d="M-16 6h28m-24 2h9" stroke-width="1"/>
      </g>
      <g id="cottage-grass" stroke-width="1.3">
        <path d="M0 0q-1-13-10-17q7 7 7 16m5 1q0-11 8-14M-6-1l-9-7M2-1l8-6m-19 6-5-1M5 1l13-3M0-5l1-15"/>
        <path fill="#8b6235" d="M1-18l-2-5 2-3 2 4Z"/>
      </g>
    </defs>

    <path fill="#8d572b" stroke="none" opacity=".15" d="M-147 1Q-121-13-52-9L92-12 147 0Q70 12-6 4Q-105 9-147 1Z"/>
    <path stroke-width="1.2" d="M-138 1h68m-33 3 73-1m-39 4 28-1M31 5l82-2M62 8l23-1M-9 10l29-1M115 0h30"/>

    <!-- Bent stone chimney and a wisp of smoke -->
    <g transform="translate(-77 -150) rotate(-7)">
      <g stroke="url(#woodsmoke)">
        <path class="smoke" stroke-width="2.4" d="M-2 0C-17-20 24-22 12-40S21-55 29-65"/>
        <path class="smoke" transform="translate(6 -2) scale(.87 .75)" stroke-width="1.8" opacity=".78"
          d="M-2 0C-17-20 24-22 12-40S21-55 29-65"/>
      </g>
      <path fill="#dec18e" d="M-8 7h18l-1 22 7 35h-30l7-36Z"/>
      <path fill="url(#cottage-hatch)" d="M2 7h8L9 29l7 35H5L1 26Z"/>
      <path fill="#b77549" d="M-12 0h25l-1 7h-23Z"/>
      <path d="M-8 14H1m-9 6h15m-10-6v6m6 0v6m-9 0h8m-12 8H5m-7 0v6m-8 0h6" stroke-width="1.25"/>
    </g>

    <!-- Round tower, copper cap and pennant -->
    <path fill="#f8e6bf" d="M55-120h48l4 71H51Z"/>
    <path fill="#d5aa74" stroke="none" d="M87-118l1 61 18 6-3-69Z"/>
    <path fill="url(#cottage-hatch)" stroke="none" d="M55-121h48l1 50-12-4-2-31-35-4Z"/>
    <path fill="url(#hearth)" d="M72-98v-11q0-6 5-7 5 1 5 7v12Zm18 2v-12q0-5 3-5 4 2 4 8v10Z"/>
    <path d="M70-95l14 1m3 1 12 1m-22-22v15m-4-8h9m-21-2v10" stroke-width="1.25"/>
    <path fill="#915031" d="M42-124q30 5 69-1l-6 8q-24 4-57-1Z"/>
    <path fill="#b75331" d="M37-124Q68-134 90-181Q84-143 114-124Q86-116 37-124Z"/>
    <path fill="#693c2a" opacity=".55" stroke="none" d="M90-180Q78-132 69-121q27 2 45-3Q85-145 90-180"/>
    <path d="M54-133q20 5 50 0m-36-12q12 4 27 0m-15-11q5 2 11 0M90-181q-9 34-29 59m27-52q-3 34 8 52m-8-46q-9 35-8 46" stroke-width="1.35"/>
    <path d="m59-136 10-10m-1 10 5-5m-24 15 5-5" stroke="#ffdc92" stroke-width="1.2"/>
    <path d="M90-180l2-20"/>
    <path fill="#b54e2e" d="M92-198c15-11 28 9 46-1l-12 10 6 5c-18 4-28-12-41-3Z"/>
    <circle cx="90" cy="-181" r="3.7" fill="#f5bb4e"/>

    <!-- Limewash, dark timber braces and stone foundation -->
    <path fill="#f9e8bf" d="M-107-65l79-84 91 74 47-1-3 68Q52-2 22-4l-120-2Z"/>
    <path fill="#e2b878" stroke="none" d="M-101-65l77-72 68 78 62-9-1 19-61 7-3 36-9-1 1-46-58-74-57 67Z"/>
    <path fill="url(#cottage-hatch)" stroke="none" d="M-103-62l77-79 66 72 70-8-2 26-65 6-4 31-7-36-52-70-69 60Z"/>
    <path stroke="#5d3b27" stroke-width="5" d="M-103-60l5 50m129-54 2 55m71-57-1 52M-93-58q52 3 120-5M-32-59l-2 51M-97-57l17 17m44-16-13 15m85-11 15 12m49-15L90-44"/>
    <path d="M-30-116v23m-37 14 18 19m21 0v-11M-3-62l15-15" stroke="#5d3b27" stroke-width="3.8"/>
    <path fill="#d3af7d" d="M-101-18l83 3v11l-82-1ZM18-13l90-7-1 13-89 4Z"/>
    <path d="M-101-12l81 2m-70-6v4m20-3v4m18-5v5m16-4v5m-45 0v5m19-6v6m20-5v5M19-8l88-6m-73 0v5m18-6v4m23-6v4m17-5v4M24-7v4m18-6v5m19-6v4m24-5v3" stroke-width="1.25"/>

    <!-- Swooping tiled roof -->
    <path fill="#573327" d="M-133-74Q-124-50-75-105L-28-154Q-3-78 54-67L130-82Q115-52 37-52Q0-57-29-128Q-84-42-127-56Z"/>
    <path fill="#bd5a34" d="M-136-73C-112-41-41-142-25-162Q-23-159-21-154C-36-128-110-19-136-73Z"/>
    <path fill="#b85a32" d="M-25-162Q13-125 59-133C64-104 100-61 132-84Q131-54 37-59C1-67-21-125-25-162Z"/>
    ${shingles()}
    <path d="M-25-162C-18-111 5-72 37-59Q125-52 132-84M-134-71Q-114-45-53-126" stroke="#ffd28b" stroke-width="2"/>
    <path fill="#8d442c" d="M-36-162Q-23-166-16-150C6-83 23-58 57-71C57-42 7-47-28-140Q-51-98-92-71Q-54-107-31-154Z"/>
    <path d="M-26-154C-5-85 26-48 53-68M-30-146l-23 33" stroke="#f7c377" stroke-width="1.6"/>
    <path d="M-30-161q11-11 3-19m0 1-6 5 5 3" stroke-width="2.2"/>

    <!-- Cut shadows under the eaves and little breaks in the plaster -->
    <path stroke-width=".95" opacity=".8" d="M-99-62l8 4m2-11 7 6m-1-9 9 8m-2-12 10 8m-3-13 10 8m-4-14 10 8m-4-14 9 7m-3-14 5 3m1-9 5 4m-1-11 4 3m0-10 4 3M38-54l-3 6m9-5-3 6m10-6-3 7m10-7-3 6m12-6-2 4m10-5-2 4m11-5-2 5m10-6-2 6m10-6-2 6"/>
    <path stroke-width="1.1" opacity=".75" d="M-93-28h6m-7 4h3m40-27h8m-2 4h3m-12-26h-4m-2 3h3M39-19h8m-6-3h2m48-5h7m-5-4h2M-100-23l2-18m61 5 1 16M36-41v12m65-11v15"/>
    <path stroke="#f3c085" stroke-width=".9" d="M-93-57l42 .6m-48 1 1 24m68-27 43-3m-46 6 1 23m62-20 2 14M-93-73l13-8M-61-100l13-14M-11-138l24 12M22-121l16 4M63-69l22-2m11-3 7-1"/>

    <!-- Windows, arched door and hanging lantern -->
    <circle cx="-28" cy="-87" r="19" fill="#875332"/>
    <circle cx="-28" cy="-87" r="15" fill="url(#hearth)"/>
    <path d="M-28-102v30m-15-15h30m-26-10 11 10 11-10M-38-76l10-11 10 11" stroke-width="1.6"/>
    <circle cx="-28" cy="-87" r="4.3" fill="#fff1a4"/>
    <use href="#cottage-window" transform="translate(-65 -24)"/>
    <use href="#cottage-window" transform="translate(68 -26)"/>
    <path fill="#cfa36c" d="M-21 0l1-29Q-21-49 0-55Q21-49 20-29L21 0Z"/>
    <path fill="#74422a" d="M-16-1v-29Q-16-44 0-50Q16-44 16-30V0Z"/>
    <path fill="url(#hearth)" d="M-13-28Q-14-42 0-47Q14-42 13-28Z"/>
    <path d="M0-47v19m-10-10 10 10 10-10m-20 13v23m7-24 1 24m7-23v24m5-25v25M-14-22h9m-9 15h9" stroke-width="1.6"/>
    <path d="M-11-20v8m6-6v5m9-8v9" stroke="#b97942" stroke-width="1"/>
    <circle cx="9" cy="-16" r="2.5" fill="#f5bc55"/>
    <path d="M-21 0h41l5 4h-50Z" fill="#e7c68c"/>
    <path d="M29-44l-7-4 2 8M20-39h8l-4-4Z"/>
    <circle cx="24" cy="-34" r="19" fill="url(#lamplight)" stroke="none"/>
    <path fill="#ffdc69" d="M19-39h10l-2 11h-6Z"/>
    <path d="M21-27h6m-3 0v3"/>

    <use href="#cottage-grass" transform="translate(-105 -2) scale(1.2)"/>
    <use href="#cottage-grass" transform="translate(-52 -3) scale(.65)"/>
    <use href="#cottage-grass" transform="translate(108 -4) scale(1.1)"/>
    <use href="#cottage-grass" transform="translate(131 -1) scale(-.72 .8)"/>
    <path fill="#fae1ab" d="M-126-2l2-10h4l1 10Zm12 3 2-9h3l1 9Z"/>
    <path fill="var(--cap)" d="M-133-12q10-16 21 0Zm16 5q6-10 13 0Z"/>
    <path d="M-127-15l2-2m4 2h1m7 6h1" stroke="#fff0ba" stroke-width="1.7"/>
  </g>`
}

// Short curved rows narrow towards the ridge and follow the sag of the eaves.
function shingles() {
  const rows = [
    [-20, -148, 61, -125], [-17, -136, 65, -116], [-13, -124, 70, -107],
    [-8, -112, 76, -99], [-2, -100, 83, -91], [5, -89, 92, -83],
    [14, -77, 105, -78], [25, -68, 121, -75],
  ]
  const lines = rows.map(([x, y, end, bottom], row) => {
    const span = end - x
    const bow = 17 - row * 0.8
    let d = `M${x} ${y}q${span / 2} ${bow + (bottom - y) / 2} ${span} ${bottom - y}`
    for (let tile = 1 + (row % 2) * 0.45; tile < 10; tile++) {
      const t = tile / 10
      const top = y + t * (bottom - y) + 2 * t * (1 - t) * bow
      d += `M${(x + span * t).toFixed(1)} ${top.toFixed(1)}l${-2 - row} -8`
    }
    return d
  })
  return `<path d="${lines.join('')}" stroke-width="1.2" opacity=".74"/>`
}
