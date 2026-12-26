function Cabin({
  x,
  y,
  scale = 1,
  winter = false,
}: {
  x: number
  y: number
  scale?: number
  winter?: boolean
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} strokeLinejoin="round">
      <rect
        x="-41"
        y="-47"
        width="84"
        height="51"
        fill={winter ? '#9e5460' : '#ed9b46'}
        stroke="#713e38"
        strokeWidth="4"
      />
      <path
        d="M-52-45L-42-72L0-92L42-72L53-45Z"
        fill={winter ? '#b04349' : '#e14d3d'}
        stroke="#813a30"
        strokeWidth="5"
      />
      <path
        d="M-49-53L-38-73L0-90L39-73L49-53"
        fill="none"
        stroke={winter ? '#f0fcff' : '#ffbd55'}
        strokeWidth={winter ? 12 : 5}
      />
      <path d="M-13 4V-24Q0-39 13-24V4" fill="#633932" />
      {[-30, 30].map((px) => (
        <g key={px} transform={'translate(' + px + ' -23)'}>
          <rect
            x="-6"
            y="-8"
            width="14"
            height="18"
            rx="2"
            fill="#ffe999"
            stroke="#703537"
            strokeWidth="3"
          />
          <path d="M-6 1H8M1-8V10" stroke="#be7549" strokeWidth="2" />
        </g>
      ))}
      <circle cy="-63" r="9" fill="#fff1af" stroke="#693d47" strokeWidth="4" />
    </g>
  )
}

function Castle() {
  return (
    <g transform="translate(151 144)" stroke="#382a64" strokeWidth="3" strokeLinejoin="round">
      <path d="M-47 0V-59H47V0" fill="#9072cc" />
      {[-46, 46, 0].map((x) => (
        <g key={x} transform={`translate(${x} 0) scale(1 ${x ? 0.82 : 1.18})`}>
          <path d="M-16 0V-65H16V0" fill="#d6bafb" />
          <path d="M-22-64L0-100L22-64Z" fill="#8749ba" />
          <path d="M0-99V-115L21-107L0-104" fill="#fba458" />
          <rect x="-5" y="-53" width="10" height="18" rx="5" fill="#ffeaa0" />
          <path d="M-10 0V-14A10 10 0 0 1 10-14V0" fill="#654585" />
        </g>
      ))}
    </g>
  )
}
export function Horizon({ level }: { level: number }) {
  return (
    <>
      {level === 5 && (
        <g className="aurora">
          <path
            d="M0 60Q120-28 260 28T568 24T960 34"
            stroke="#4cf6cb"
            fill="none"
            strokeWidth="15"
            opacity=".55"
          />
          <path d="M0 38Q192-32 300 16T566 0T960 35" stroke="#a4fae5" strokeWidth="5" fill="none" />
        </g>
      )}
      {level >= 4 &&
        [5, 117, 214, 604, 724, 892].map((x, i) => (
          <g transform={`translate(${x} ${i % 2 ? 44 : 71})`} key={x}>
            <path d="M-120 102L0 0L124 102" fill={level === 4 ? '#8fadd9' : '#6d60a8'} />
            <path d="M0 0L-16 103L116 103" fill={level === 4 ? '#7799cd' : '#514687'} />
            <path d="M-43 37L0 0L51 42L19 31L4 48L-11 29Z" fill="#edfaff" />
          </g>
        ))}
      {level === 0 && (
        <g className="farmBalloon" transform="translate(724 63)">
          <path d="M-9 18L-5 35H5L9 18" stroke="#834239" strokeWidth="2" fill="none" />
          <rect x="-7" y="32" width="14" height="10" rx="3" fill="#8e512e" />
          <path d="M-9 23C-61-30 59-39 10 23Z" fill="#fa763d" />
          <path d="M-4 23C-29-30 29-33 4 23Z" fill="#ffe6a1" />
        </g>
      )}
      {level === 1 && (
        <>
          <Cabin x={163} y={148} scale={1.2} />
          <Cabin x={742} y={139} scale={0.72} />
        </>
      )}
      {level === 2 && (
        <>
          <Cabin x={742} y={146} scale={0.9} />
          <path
            d="M232 19Q290 71 350 46M630 47Q745 57 807 9"
            fill="none"
            stroke="#8c5136"
            strokeWidth="3"
          />
          {[250, 280, 310, 655, 690, 730, 763].map((x, i) => (
            <path
              key={x}
              transform={`translate(${x} ${[33, 47, 51, 48, 47, 41, 30][i]})`}
              d="M-9 0L0 19L9 0Z"
              fill={i % 2 ? '#fff3a6' : '#df4757'}
            />
          ))}
        </>
      )}
      {level === 3 && (
        <g className="farmTrain" transform="translate(0 128)">
          <path d="M0 3H960" stroke="#644276" strokeWidth="8" />
          <g className="rolling">
            {[0, 1, 2].map((i) => (
              <g key={i} transform={`translate(${i * 56} 0)`}>
                <rect
                  x="1"
                  y="-30"
                  width="53"
                  height="25"
                  rx="6"
                  fill={i === 2 ? '#dd5447' : '#446995'}
                  stroke="#393464"
                  strokeWidth="3"
                />
                {i === 2 && (
                  <path
                    d="M8-29V-43H26V-29M38-28V-39H45V-28"
                    fill="#ac433b"
                    stroke="#463568"
                    strokeWidth="4"
                  />
                )}
                {[9, 25, 41].map((x) => (
                  <rect key={x} x={x} y="-25" width="9" height="11" rx="2" fill="#ffeb96" />
                ))}
                {[11, 44].map((x) => (
                  <circle key={x} cx={x} cy="-6" r="6" fill="#282853" />
                ))}
              </g>
            ))}
          </g>
        </g>
      )}
      {level === 4 && (
        <>
          <Cabin x={151} y={150} winter />
          <Cabin x={742} y={138} winter scale={0.77} />
        </>
      )}
      {level === 5 && <Castle />}
    </>
  )
}

export function EdgeTrees({ level }: { level: number }) {
  if (level < 4)
    return (
      <>
        <use href="#farmTree" transform="translate(44 200) scale(1.2)" />
        <use href="#farmTree" transform="translate(845 165) scale(.63)" />
        <use href="#farmTree" transform="translate(919 211) scale(1.3)" />
      </>
    )
  return (
    <>
      {[30, 83, 886, 931].map((x, i) => (
        <g
          key={i}
          transform={`translate(${x} ${i === 1 || i === 2 ? 180 : 210}) scale(${i === 1 || i === 2 ? 0.78 : 1.2})`}
        >
          <path d="M-7 0V-59H7V0" fill="#775465" />
          {[0, 1, 2].map((j) => (
            <g key={j} transform={`translate(0 ${-14 - 30 * j}) scale(${1 - j * 0.18})`}>
              <path d="M-59 0L0-94L59 0Q0 16-59 0" fill={level === 4 ? '#24657e' : '#30376d'} />
              <path
                d="M-46-19L0-94L46-19Q34-9 18-20Q-2 3-20-19Q-33-9-46-19"
                fill={level === 4 ? '#f6fffe' : '#897ad5'}
              />
            </g>
          ))}
        </g>
      ))}
    </>
  )
}
export function Weather({ level }: { level: number }) {
  if (level < 2) return null
  return (
    <g className={'farmWeather weather' + level}>
      {Array.from({ length: level === 4 ? 64 : 32 }, (_, i) => {
        const x = (i * 183) % 960,
          y = (i * 79) % 606
        return (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={2 + (i % 3)}
            fill={level === 4 ? '#fff' : level === 2 ? '#ffad2b' : '#fff6a2'}
            style={{ animationDelay: -i * 0.41 + 's' }}
          />
        )
      })}
    </g>
  )
}
