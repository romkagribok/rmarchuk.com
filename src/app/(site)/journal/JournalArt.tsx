// Carved lines double back around the eyes of the grain. Tile in desk
// coordinates so the pattern stays the same size on long articles.
export function Walnut() {
  return (
    <svg className="journal-walnut" aria-hidden="true" width="100%" height="100%">
      <defs>
        <pattern id="walnut-boards" width="1060" height="336" patternUnits="userSpaceOnUse">
          <path fill="#f3b471" opacity=".09" d="M0 0h1060v155H0z" />
          <path stroke="#f3b471" strokeOpacity=".36" d="M0 3h1060M0 158h1060" />
          <path stroke="#230e0a" strokeWidth="3" d="M0 0h1060M0 155h1060" />
          <g fill="none" stroke="#31170e" strokeWidth="1.3">
            <path id="walnut-veins" d="M0 14C120 14 205 31 296 20S520 7 709 18S940 14 1060 14
              M0 34C91 34 164 47 253 40S402 19 543 28S868 39 1060 34
              M0 61C104 61 134 43 260 54S487 29 655 50S912 61 1060 61
              M0 69C97 69 135 55 210 65S307 94 408 79S527 37 701 65S942 69 1060 69
              M0 86C124 86 112 56 240 82S388 108 506 71S730 86 806 81S976 86 1060 86
              M0 113C96 113 133 86 257 103S423 95 523 91S708 118 822 99S966 113 1060 113
              M0 131C98 131 133 119 195 120S275 139 415 123S633 137 745 124S900 131 1060 131
              M0 145C173 145 188 136 268 142S440 126 606 139S857 145 1060 145
              M0 171C141 171 254 196 414 174S755 182 895 173S987 171 1060 171
              M0 202C178 202 233 217 355 205S641 155 810 191S975 202 1060 202
              M0 225C100 225 309 221 440 201S602 174 723 193S786 248 954 233L1060 225
              M0 248C200 248 314 252 489 220S685 205 769 235S971 248 1060 248
              M0 267C146 267 255 280 406 250S658 215 766 251S950 267 1060 267
              M0 283C200 283 212 301 373 273S657 247 740 266S902 283 1060 283
              M0 310C150 310 146 321 340 297S577 273 822 299S945 310 1060 310
              M0 326C120 326 170 334 297 320S520 294 700 308S962 326 1060 326" />
            <use href="#walnut-veins" y="3" stroke="#efb479" strokeWidth=".9" opacity=".72" />
            <use href="#walnut-veins" y="6" strokeDasharray="41 4 9 5 127 20 3 31" opacity=".52" />
            <path d="M246 66Q312 87 421 64Q299 71 246 66ZM727 119Q840 104 896 118Q818 112 727 119Z
              M764 195C830 207 880 231 951 217Q835 220 764 195Z" fill="#35190f" />
            <path d="M788 197Q838 196 910 212Q844 217 788 197ZM30 295Q87 284 193 302M437 293Q584 268 741 294" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#walnut-boards)" />
    </svg>
  )
}

export function Candle() {
  return (
    <svg className="journal-candle" aria-hidden="true" viewBox="0 0 160 204">
      <defs>
        <linearGradient id="journal-brass">
          <stop stopColor="#603619" />
          <stop offset=".18" stopColor="#e5a256" />
          <stop offset=".31" stopColor="#ffe3a0" />
          <stop offset=".57" stopColor="#ac6127" />
          <stop offset=".83" stopColor="#733512" />
          <stop offset="1" stopColor="#dfa35d" />
        </linearGradient>
        <linearGradient id="journal-wax">
          <stop stopColor="#df9f54" />
          <stop offset=".25" stopColor="#fff5c3" />
          <stop offset=".62" stopColor="#ffe39b" />
          <stop offset="1" stopColor="#bd7836" />
        </linearGradient>
        <radialGradient id="journal-glow">
          <stop stopColor="#fff4ae" />
          <stop offset=".27" stopColor="#ffca59" stopOpacity=".68" />
          <stop offset="1" stopColor="#ff9425" stopOpacity="0" />
        </radialGradient>
        <pattern id="journal-hatch" width="5" height="5" patternUnits="userSpaceOnUse">
          <path d="M0 5L5 0" stroke="#492017" strokeWidth="1.2" />
        </pattern>
      </defs>
      <ellipse cx="90" cy="173" rx="76" ry="26" fill="#241209" opacity=".55" />
      <g stroke="#492719" strokeWidth="2" strokeLinejoin="round">
        <path fill="url(#journal-brass)" d="M8 152Q12 189 80 189T152 152Z" />
        <ellipse cx="80" cy="152" rx="73" ry="26" fill="#ffdb87" />
        <ellipse cx="80" cy="152" rx="66" ry="21" fill="url(#journal-brass)" />
        <ellipse cx="80" cy="154" rx="59" ry="17" fill="#723916" opacity=".67" />
        <path stroke="#ffce76" fill="none" d="M24 155Q48 177 132 160M29 175Q53 188 88 185" />
        <path fill="#f2c578" d="M45 141q-22 17 6 15c17 0 8 11 40 6s41-11 24-18z" />
        <path fill="url(#journal-wax)" d="M51 67H109V148Q79 165 51 148Z" />
        <path fill="url(#journal-hatch)" stroke="none" opacity=".55" d="M94 71H108V148L91 154Z" />
        <path fill="#fff1b8" d="M51 67C54 53 71 65 85 60S112 59 109 76Q106 87 102 80C94 70 102 110 93 109S94 75 82 78S72 73 67 79Q62 98 58 77Z" />
        <path d="M58 67Q78 78 104 65" fill="#e0a456" stroke="#bd7728" />
      </g>
      <circle className="journal-light" cx="80" cy="45" r="134" fill="url(#journal-glow)" />
      <path d="M80 70Q82 59 77 51" stroke="#492219" strokeWidth="3" fill="none" />
      <g className="journal-flame">
        <path fill="#ffb52d" d="M81 62C53 53 83 23 85 7C84 33 112 50 81 62" />
        <path fill="#fffde0" d="M81 60C62 51 81 34 84 17C82 35 103 49 81 60" />
        <path fill="#ffa12a" d="M81 60Q72 57 81 44Q89 57 81 60" />
      </g>
    </svg>
  )
}

export function Ridge() {
  return (
    <svg className="journal-ridge" aria-hidden="true" viewBox="0 0 260 85" fill="none" stroke="currentColor" strokeLinejoin="round">
      <circle cx="105" cy="32" r="17" strokeWidth=".9" />
      <path d="M3 63l34-24 8 2 20-14 12 13 9 2 17 13 20-18 6-1 23-27 7 12 9 5 21 23 17-16 9 10 9 1 31 21" strokeWidth="2" />
      <path d="M78 66l17-13 8 2 23 10m-23-10 8-1 13-14 6-2 22-29-13 28 10-5-20 23 13-7-12 15m22-54 3 21 6-2 13 24-10-9 5 11-12-15-7 18m7-38 8 14 10 6 7 13 7-3 23 15M28 58l37-31-9 17 8-4-17 17 18-10-12 14m12-34 4 17 12 7-6-10m131-8-7 18 9-5-10 12m8-25 6 15 14 9M17 66q49-12 84 1m41 0q34-12 70 0M44 73h172m-145 5h118" />
      <path strokeWidth=".8" d="M135 42l-16 16m14-11-12 13m8-7-6 8m43-31 14 18m-10-14 12 16m-13-10 12 17M73 46l8 9m-12-8 9 10m125-5 7 7M38 43l-9 10m12-10-8 8M90 25h30M85 29h39M83 33h41M89 37h29M93 41h21" />
    </svg>
  )
}
