export default function TrailFox() {
  return (
    <svg
      className="trail-fox"
      preserveAspectRatio="xMidYMax meet"
      viewBox="0 0 420 270"
      fill="none"
      stroke="#433427"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <defs>
        <pattern id="fox-fur" width="12" height="12" patternUnits="userSpaceOnUse" strokeWidth=".9">
          <path d="M1 2l3 6m1-8 4 8m1-3 2 5M6 9l1 3" />
        </pattern>
        <pattern id="fox-earth" width="37" height="7" patternUnits="userSpaceOnUse" strokeWidth="1">
          <path d="M0 4l15-2m-8 4 28-3m-12-2h9" />
        </pattern>
        <g id="fox-grass" strokeWidth="1.6">
          <path
            d="M-24 0l11-2-11-11 15 8Q-12-16-19-22Q-5-13-3-5l3-24 3 21q6-14 17-20Q9-14 7-4l18-11-12 13 19 1"
            fill="#93945d"
          />
          <path d="M-9 2l-8-3M3 0l2-13M8 2l5-2m7 2 9 1" />
        </g>
      </defs>
      {/* A little island of worn ground where the trail runs out. */}
      <path
        d="M22 220Q67 209 97 211L135 200Q195 193 251 201Q342 193 397 218Q368 228 274 230L238 238Q152 240 22 220Z"
        fill="#e8d8aa"
        stroke="none"
      />
      <path
        d="M34 219Q101 208 141 206Q260 189 390 217Q280 237 82 228Z"
        fill="url(#fox-earth)"
        stroke="none"
        opacity=".64"
      />
      <path
        strokeWidth="1.45"
        d="M16 221l61-3m-28-2 19-1m-9 11 91 5m-52-4 43 1m0 8 45 1m-29 4 51-1m19-3 57-4m-27-1 19-2m34-2 60-6m-24-2 50-2M74 212l28-2 15-7 22-1m169 1 38 2 15 7"
      />
      <use href="#fox-grass" transform="translate(117 210) scale(-.88 .91)" />
      <use href="#fox-grass" transform="translate(355 211) scale(.84)" />
      {/* Brush, white tip and tufts. */}
      <path
        fill="#bc5428"
        d="M236 187Q263 206 286 184C307 162 312 130 360 132L350 139Q373 130 395 141Q375 146 368 159L376 156Q363 170 358 187L357 180Q340 214 296 219Q250 225 230 207Z"
      />
      <path
        fill="#f9edcd"
        strokeWidth="1.7"
        d="M341 135Q351 131 360 132L350 139Q373 130 395 141Q375 146 368 159L376 156Q363 170 358 187L357 180L346 195L352 175L340 184L345 164L334 170L341 151L331 154Z"
      />
      <path
        fill="#773221"
        stroke="none"
        d="M240 186Q265 213 302 190L293 199Q326 193 345 174Q318 215 271 217L232 207Z"
      />
      <path
        strokeWidth="1.2"
        d="M292 193l14-15m-9 16 15-18m6-9 11-13m-20 14 15-16m-5 0 12-8m30 5 13-5m-12 10 6-5m-15 23 5-8m-63 46 22-10m-11 0 25-17m-15 7 12-11m-50 35 17-6m30-14 12-12"
      />
      {/* Haunch, dark socks and the pale throat. */}
      <path
        fill="#ca612d"
        d="M165 72Q210 58 222 96Q230 114 246 125Q285 149 273 192Q269 211 238 215L185 215L181 160Q141 135 165 72Z"
      />
      <path fill="#863820" stroke="none" d="M193 113Q199 149 236 161L220 201L211 209L183 205L174 154Z" />
      <path
        fill="url(#fox-fur)"
        stroke="none"
        opacity=".6"
        d="M210 95Q222 116 243 137Q264 157 267 171L249 170L227 149L220 145Z"
      />
      <path fill="#442f24" d="M164 133L182 145L176 202Q177 211 170 215H147Q143 211 155 205L161 202Z" />
      <path fill="#c35325" d="M242 155Q206 148 210 188L211 201L195 205Q181 218 205 218L250 214" />
      <path fill="#523324" d="M188 156L205 166L196 207Q198 216 193 219L166 219Q163 212 179 207Z" />
      <path fill="#e78439" d="M183 124L202 128L207 173L201 164L196 179L192 167L185 173L182 150" />
      <path
        fill="#fff2d2"
        d="M151 85Q142 111 154 128L151 117Q158 143 178 159L175 147L184 153Q183 131 198 121L192 122Q210 106 202 84Z"
      />
      <path
        strokeWidth="1.15"
        d="M153 106l7 19m0-8 7 18m-4-17 8 14m6 8 3-12m4-7 9-13m-15 36-4-5m18 11 4 11m14-46 9 14m-4-5 12 14m-6-16 12 16m2 22q-18-3-21 19m4-8 8-6m-16 45 22-3m-38-19 1-11m-7 19 2-15"
      />
      <path
        stroke="#d1a270"
        strokeWidth="1.3"
        d="M152 213l4-3m2 4 3-4m10 8 4-4m4 4 3-4m6-12 2-14m-22 8 1-15"
      />
      {/* Upright ears and an upturned muzzle. */}
      <path fill="#73341e" d="M165 59Q152 43 160 16L184 51Z" />
      <path
        fill="#ec8b42"
        d="M153 59Q167 39 194 49L208 54L224 75L213 72L225 85L211 82L215 90Q197 100 180 98L159 103L165 98Q146 95 138 80L118 65Q138 67 153 59Z"
      />
      <g className="fox-ear">
        <path fill="#a74523" d="M187 59Q193 37 221 17Q222 43 208 64" />
        <path fill="#432d24" d="M196 55Q202 40 216 28Q214 48 205 60L205 51L201 56L200 49Z" />
      </g>
      <path
        fill="#fff2d6"
        strokeWidth="1.55"
        d="M120 66L146 77Q159 87 191 69L183 78L205 74Q186 94 168 96L155 93L141 84Z"
      />
      <path
        fill="#30241f"
        d="M116 65Q118 61 127 65L123 73Q119 73 116 65ZM155 64Q162 62 168 67Q158 72 155 64Z"
      />
      <circle cx="160" cy="65" r="1.4" fill="#fff2d6" stroke="none" />
      <path
        strokeWidth="1.3"
        d="M132 76q13 9 23 8M151 59l9-3m12-4 6-1m-8 5 8-2m14 10 8-4m-1 7 10-2m-12 7 9-1m-26 15 10-6m-18 10 9-6m-34-7-25 1m26 2-20 4"
      />
      <use href="#fox-grass" transform="translate(282 217) scale(.66 .54)" />
      <use href="#fox-grass" transform="translate(61 222) scale(.5)" />
      <g className="fox-visitor" strokeWidth="1.7">
        <g className="fox-wings" fill="#eeb84e">
          <path d="M82 51C67 48 58 22 78 32Q84 36 82 51ZM83 51C86 28 109 35 98 45Q95 53 83 51Z" />
          <path fill="#fcf1c6" d="M82 51C60 44 73 68 82 51ZM83 51C105 47 89 68 83 51Z" />
        </g>
        <path d="M79 45Q85 51 83 56M82 48l3-6" />
      </g>
    </svg>
  )
}
