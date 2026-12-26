import { EdgeTrees, Horizon, Weather } from './Landmarks'
import { memo } from 'react'

// SVG scenery and sprites stay inside the offline build.
export const Meadow = memo(function Meadow({ level }: { level: number }) {
  return (
    <svg className="meadow" viewBox="0 0 960 600" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="farmSky" x2="0" y2="1">
          <stop stopColor="var(--sky)" />
          <stop offset="1" stopColor="var(--horizon)" />
        </linearGradient>
        <linearGradient id="farmGrass" x2="0" y2="1">
          <stop stopColor="var(--grass)" />
          <stop offset="1" stopColor="var(--shade)" />
        </linearGradient>
        <linearGradient id="moleCoat" x2="0" y2="1">
          <stop stopColor="#ae6c49" />
          <stop offset=".75" stopColor="#753e31" />
        </linearGradient>
        <linearGradient id="goldCoat" x2="0" y2="1">
          <stop stopColor="#ffde59" />
          <stop offset="1" stopColor="#e48021" />
        </linearGradient>
        <linearGradient id="burrow" x2="0" y2="1">
          <stop stopColor="#411f21" />
          <stop offset="1" stopColor="#874127" />
        </linearGradient>
        <g id="farmCloud" fill="#fffdf4">
          <path d="M0 36Q0 20 22 20C24-3 60-7 69 15Q94 6 102 28Q125 26 126 39H8Z" />
          <ellipse cx="145" cy="37" rx="11" ry="3" />
        </g>
        <g id="farmTree">
          <ellipse cy="4" rx="56" ry="10" fill="#2b612b" opacity=".24" />
          <path d="M-12 4L-6-71H8L12 3Q0 8-12 4" fill="#845036" />
          <path d="M-6-4L-3-59L1-58V-8Z" fill="#ca8a4e" />
          <path
            d="M-16-49C-70-37-75-93-45-107C-47-162 37-164 40-111C90-92 55-32 16-50Q1-38-16-49"
            fill="#408356"
          />
          <path
            d="M-38-68Q-67-77-45-107C-47-162 37-164 40-111Q60-103 52-82Q25-84 22-70Q-7-87-38-68"
            fill="#74b747"
          />
          <path d="M-42-107Q-32-157 20-139Q9-118-14-120Q-19-101-42-107" fill="#aed95a" />
          {[-30, 12, 36, -8].map((x, i) => (
            <g key={x} transform={'translate(' + x + ' ' + [-93, -117, -87, -64][i] + ')'}>
              <circle r="8" fill="#bc442f" />
              <circle cy="-2" r="7" fill="#ff7146" />
              <circle cx="-3" cy="-4" r="2" fill="#fff2ac" />
            </g>
          ))}
        </g>
        <g id="farmTuft">
          <path
            d="M0 0Q-2-11-14-13Q-8-14-3-10Q-4-18 3-21L4-8Q11-15 17-14Q9-10 8-2Z"
            fill="#417936"
            opacity=".45"
          />
          <path d="M-1-4Q-6-13-14-13L-6-11L-7-17ZM0-5Q-3-18 4-23L3-6Z" fill="#f8fca1" opacity=".7" />
        </g>
        <g id="farmBloom">
          <use href="#farmTuft" />
          <path d="M2-3L-1-21" stroke="#4e8b42" strokeWidth="3" />
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse
              key={a}
              transform={'rotate(' + a + ' 0 -22)'}
              cy="-30"
              rx="5"
              ry="8"
              fill="currentColor"
            />
          ))}
          <circle cy="-22" r="6" fill="#ffa926" />
        </g>
        <g id="farmFence">
          <path d="M0-49H275V-37H0ZM0-22H275V-11H0Z" fill="#cd894b" stroke="#ad6b39" strokeWidth="2" />
          {[10, 65, 120, 175, 230].map((x) => (
            <g key={x} transform={'translate(' + x + ' 0)'}>
              <path d="M0 0V-60L10-68L20-60V0Z" fill="#edb977" stroke="#c5824d" strokeWidth="2" />
              <path d="M3-5V-58L10-64" fill="none" stroke="#ffe2a1" strokeWidth="4" />
              <circle cx="11" cy="-42" r="2.5" fill="#af6941" />
            </g>
          ))}
        </g>
      </defs>
      <path fill="url(#farmSky)" d="M0 0H960V205H0Z" />
      <circle cx="794" cy="60" r="46" fill="#fff7bd" opacity=".32" />
      <circle cx="794" cy="60" r="33" fill="#fff8b8" />
      <g opacity=".85" className="farmClouds">
        <use href="#farmCloud" transform="translate(0 20) scale(.8)" />
        <use href="#farmCloud" transform="translate(228 54) scale(.62)" />
        <use href="#farmCloud" transform="translate(619 19) scale(.58)" />
        <use href="#farmCloud" transform="translate(800 57) scale(.93)" />
      </g>
      <path
        d="M0 113Q66 79 185 125Q268 62 381 132Q504 60 624 129Q735 51 874 128L960 100V205H0Z"
        fill="var(--distant)"
      />
      <path d="M0 129Q142 84 317 142Q490 114 627 146Q831 80 960 110V210H0Z" fill="var(--hill,#689942)" />
      <Horizon level={level} />
      {(level === 0 || level === 2) && (
        <g transform="translate(164 85)">
          <path d="M-20 0L-32 78H32L20 0Z" fill="#fff0c2" stroke="#e8aa65" strokeWidth="3" />
          <path d="M-32 2L-7-23Q0-28 6-23L32 2V8H-32Z" fill="#d85636" />
          <path d="M-10 75V55A10 10 0 0 1 10 55V75M-5 33V20H5V33" fill="#894634" />
          <g className="windBlades">
            {[0, 90, 180, 270].map((a) => (
              <path
                key={a}
                transform={'rotate(' + a + ')'}
                d="M-2 0V-57H14V-17H2V0Z"
                fill="#fff9dd"
                stroke="#a95a38"
                strokeWidth="3"
              />
            ))}
            <circle r="8" fill="#ae4c32" stroke="#ffe09a" strokeWidth="3" />
          </g>
        </g>
      )}
      <path d="M0 145Q480 121 960 145V600H0Z" fill="url(#farmGrass)" />
      <path
        d="M0 240Q470 85 960 224M0 415Q430 245 960 369M0 600Q500 420 960 557"
        fill="none"
        stroke="#ffffb0"
        strokeWidth="60"
        opacity=".1"
      />
      <use href="#farmFence" transform="translate(-13 208) rotate(-6) scale(.95)" />
      <use href="#farmFence" transform="translate(725 180) rotate(6)" />
      <EdgeTrees level={level} />
      {Array.from({ length: 57 }, (_, i) => (
        <use
          key={i}
          href="#farmTuft"
          opacity=".62"
          transform={
            'translate(' +
            (12 + ((i * 223) % 930)) +
            ' ' +
            (175 + ((i * 117) % 418)) +
            ') scale(' +
            (0.36 + (i % 5) * 0.105) +
            ')'
          }
        />
      ))}
      <path
        d="M0 558Q31 530 64 556Q94 523 143 564Q190 550 210 585Q272 561 321 600H0ZM960 490Q929 475 910 521Q855 500 821 562Q755 541 718 600H960Z"
        fill="#458746"
      />
      <path
        d="M0 578Q22 542 67 572Q102 544 134 577Q164 564 193 600H0ZM960 541Q923 517 886 566Q825 529 788 600H960Z"
        fill="#62b34c"
      />
      {[
        [51, 267],
        [82, 256],
        [113, 376],
        [67, 488],
        [125, 562],
        [225, 535],
        [31, 583],
        [873, 279],
        [914, 322],
        [861, 432],
        [804, 541],
        [857, 583],
        [932, 566],
        [306, 589],
        [673, 569],
      ].map(([x, y], i) => (
        <use
          key={i}
          href="#farmBloom"
          color={['#fffcee', '#ffdf57', '#fffbe7', '#ff9787'][i % 4]}
          transform={'translate(' + x + ' ' + y + ') scale(' + (0.57 + (i % 4) * 0.18) + ')'}
        />
      ))}
      <Weather level={level} />
    </svg>
  )
})

export const Burrow = memo(function Burrow() {
  return (
    <svg className="burrow" viewBox="0 0 180 62" aria-hidden="true">
      <ellipse cx="90" cy="39" rx="86" ry="22" fill="#487336" opacity=".4" />
      <path
        d="M6 33Q9 20 29 17Q39 4 65 8Q87-4 113 7Q138 4 148 16Q176 17 174 36Q163 58 93 57Q19 60 6 33"
        fill="#ad5f35"
      />
      <ellipse cx="90" cy="30" rx="83" ry="24" fill="#e3a351" />
      <ellipse cx="90" cy="30" rx="71" ry="18" fill="url(#burrow)" />
      <path d="M22 28Q34 13 90 13T158 28Q122 3 22 28" fill="#542a20" />
      <path
        d="M16 29Q23 15 52 13M43 46Q62 53 83 52M130 47L147 42"
        stroke="#ffd37b"
        fill="none"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <g fill="#c37a37">
        <ellipse cx="16" cy="45" rx="8" ry="5" />
        <ellipse cx="151" cy="48" rx="6" ry="5" />
        <circle cx="169" cy="42" r="4" />
      </g>
    </svg>
  )
})

export const Critter = memo(function Critter({ gold }: { gold: boolean }) {
  return (
    <svg className="moleBody" viewBox="0 0 140 130" aria-hidden="true">
      <g stroke="#5b3023" strokeWidth="3.5">
        {[30, 110].map((x) => (
          <circle key={x} cx={x} cy="42" r="13" fill="#f8ad87" />
        ))}
        <path
          d="M17 110Q14 94 18 65Q21 19 70 19Q119 19 122 65Q126 94 123 110Q78 132 17 110Z"
          fill={gold ? 'url(#goldCoat)' : 'url(#moleCoat)'}
        />
        {gold ? (
          <path
            d="M47 26L41 5L58 14L70 2L82 14L99 5L93 26Q70 21 47 26"
            fill="#ffe148"
            strokeLinejoin="round"
          />
        ) : (
          <path
            d="M57 23Q48 12 51 9Q62 9 68 16Q71 7 82 6Q83 15 78 21"
            fill="#ab6744"
            strokeLinecap="round"
          />
        )}
      </g>
      <path
        d="M30 52Q32 34 51 31"
        stroke="#fff6c0"
        strokeWidth="6"
        strokeOpacity=".38"
        strokeLinecap="round"
        fill="none"
      />
      <ellipse cx="70" cy="87" rx="36" ry="24" fill="#ffdaab" />
      <g className="moleEyes">
        {[46, 94].map((x) => (
          <g key={x}>
            <ellipse cx={x} cy="59" rx="7.6" ry="10" fill="#321c21" />
            <circle cx={x - 2} cy="55" r="3" fill="#fff" />
            <ellipse cx={x < 70 ? 32 : 108} cy="73" rx="8" ry="4" fill="#ff9076" />
          </g>
        ))}
      </g>
      <path d="M58 83Q70 87 82 83Q80 101 70 100Q60 100 58 83" fill="#62242c" />
      <path d="M65 86H75V93H65Z" fill="#fffef5" />
      <ellipse cx="70" cy="71" rx="16" ry="11" fill="#48222c" />
      <ellipse cx="66" cy="67" rx="7" ry="3" fill="#b87367" />
      {[0, 1].map((i) => (
        <g key={i} transform={i ? 'translate(140 0) scale(-1 1)' : undefined}>
          <path
            d="M8 109Q3 99 11 94Q28 86 36 104Q39 119 19 117Z"
            fill="#fbb583"
            stroke="#6d3826"
            strokeWidth="3"
          />
          <path
            d="M14 113L12 107M23 116L21 108"
            stroke="#bd704a"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
      ))}
    </svg>
  )
})

export function Mallet() {
  return (
    <svg className="moleHammer" viewBox="0 0 114 106" aria-hidden="true">
      <g transform="rotate(-42 54 42)" stroke="#612d21" strokeWidth="4" strokeLinejoin="round">
        <rect x="45" y="24" width="18" height="96" rx="8" fill="#e89443" />
        <path d="M51 51V105" stroke="#ffcf75" strokeLinecap="round" />
        <rect x="19" y="5" width="70" height="44" rx="9" fill="#f7533e" />
        <path d="M28 35H78V46H28Z" fill="#c5322d" stroke="none" />
        <rect x="13" y="1" width="16" height="52" rx="7" fill="#ffb632" />
        <rect x="78" y="1" width="16" height="52" rx="7" fill="#ffb632" />
        <path d="M38 13H64M20 10V24M85 10V24" stroke="#fff4a3" strokeLinecap="round" />
        <path
          d="M54 17L58 24L67 25L60 31L61 40L54 36L46 40L48 31L41 25L50 24Z"
          fill="#fff1a7"
          stroke="none"
        />
      </g>
    </svg>
  )
}
