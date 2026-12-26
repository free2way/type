// Original low-resolution scenery. Static landmarks share a repeating map;
// moving vehicles use map coordinates and the weather has its own scroll speed.
type G = CanvasRenderingContext2D
const width = 320,
  height = 564
function pixels(g: G) {
  const box = (x: number, y: number, w: number, h: number, c: string) => {
    g.fillStyle = c
    g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
  }
  function oval(x: number, y: number, a: number, b: number, c: string) {
    for (let j = -b; j <= b; j++) {
      const dx = Math.floor(a * Math.sqrt(1 - (j * j) / (b * b)))
      box(x - dx, y + j, dx * 2 + 1, 1, c)
    }
  }
  function line(x: number, y: number, X: number, Y: number, c: string, r = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X - x), Math.abs(Y - y))))
    for (let i = 0; i <= n; i++) box(x + ((X - x) * i) / n, y + ((Y - y) * i) / n, r, r, c)
  }
  return { box, oval, line }
}
export function landscape(level: number) {
  const tile = document.createElement('canvas')
  tile.width = width
  tile.height = height
  const ctx = tile.getContext('2d')!,
    { box, oval, line } = pixels(ctx)
  let seed = 120 + level
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const int = (limit: number) => Math.floor(rand() * limit)
  const dark = '#203a50',
    light = '#fff1cc',
    amber = '#ef934b',
    red = '#b24634'
  const snow = level === 4,
    hot = level === 5,
    city = level === 3
  const palette = [
    [
      '#176384',
      '#1d7995',
      '#228ea4',
      '#28a7ae',
      '#5bcabc',
      '#c3ead3',
      '#ffdaa0',
      '#ddb06d',
      '#7eb351',
      '#468856',
      '#256c53',
    ],
    [
      '#236d84',
      '#328696',
      '#40999d',
      '#62ada5',
      '#b5c887',
      '#dbb875',
      '#738748',
      '#83b65b',
      '#8ec367',
      '#79ab52',
      '#73a352',
    ],
    [
      '#36586a',
      '#41717f',
      '#508d92',
      '#66a2a0',
      '#d3ab74',
      '#ffcc86',
      '#964634',
      '#bc5c37',
      '#db8045',
      '#f8a856',
      '#ffbd6b',
    ],
    [
      '#182845',
      '#1c3350',
      '#214267',
      '#2f5980',
      '#508094',
      '#f5b95d',
      '#42567c',
      '#293452',
      '#27314e',
      '#283553',
      '#263453',
    ],
    [
      '#254674',
      '#356e9f',
      '#559cca',
      '#7fcce8',
      '#c2f0f2',
      '#f7fbff',
      '#7395bd',
      '#a6c8df',
      '#d6e8f0',
      '#edf1f1',
      '#dfebf3',
    ],
    [
      '#fff499',
      '#ffbe4a',
      '#ff702d',
      '#e33a25',
      '#8e2527',
      '#ed542d',
      '#873038',
      '#512c3e',
      '#3e3043',
      '#30283c',
      '#26263a',
    ],
  ][level]
  function river(y: number) {
    const a = (2 * Math.PI * y) / height
    return 160 + Math.sin(a * 2) * 32 + Math.cos(a * 5) * 9
  }
  const islands = [
    [20, 55, 49, 41],
    [307, 142, 57, 64],
    [276, 35, 18, 14],
    [78, 222, 33, 26],
    [140, 363, 50, 44],
    [20, 425, 44, 42],
    [289, 488, 74, 56],
  ]
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const u = x + 3 * Math.sin(y / 6) + 2 * Math.cos((x + y) / 3),
        v = y + 3 * Math.sin(x / 7) + Math.sin(y / 4)
      let d = Math.abs(u - river(y)) / (43 + 9 * Math.sin(y / 15))
      if (level === 0)
        d = 2.1 - Math.min(...islands.map(([cx, cy, a, b]) => Math.hypot((u - cx) / a, (v - cy) / b)))
      if (city) d = Math.abs(x - 160) / 49
      if (hot)
        d = Math.min(
          d * 1.42,
          Math.abs(u - 260 - 60 * Math.sin(y / 50)) / 11,
          Math.abs(u - 40 + 43 * Math.sin(y / 34)) / 10,
        )
      const n = d + (rand() - 0.5) * (city ? 0.02 : 0.08)
      const c =
        n < 0.28
          ? 0
          : n < 0.49
            ? 1
            : n < 0.71
              ? 2
              : n < 0.9
                ? 3
                : n < 1
                  ? 4
                  : n < 1.09
                    ? 5
                    : n < 1.2
                      ? 6
                      : n < 1.34
                        ? 7
                        : n < 1.5
                          ? 8
                          : n < 1.57
                            ? 9
                            : 10
      box(x, y, 1, 1, palette[c])
    }
  for (let i = 0; i < 3400; i++)
    box(int(320), int(height), int(7) + 1, 1, rand() < 0.5 ? '#ffffed21' : '#0213311a')
  function pine(x: number, y: number, s = 1) {
    oval(x + 2, y, 4, 2, '#192a4d4a')
    box(x - 1, y - 5, 2, 6, '#493938')
    for (let j = 0; j < 3; j++) {
      const t = y - j * 4 * s
      for (let i = 0; i < 6; i++) {
        const w = Math.ceil(i * s * (1 - j * 0.14))
        box(x - w, t - 7 * s + i * s, 2 * w + 1, s + 1, snow ? '#315579' : '#1e6245')
        box(x - w, t - 7 * s + i * s, w + 1, s, snow ? '#b7dfef' : '#4b9753')
      }
      if (snow) box(x - 1, t - 7 * s, 3, 2, '#ffffff')
    }
  }
  function palm(x: number, y: number) {
    oval(x + 2, y, 6, 2, '#24564877')
    line(x, y, x - 2, y - 10, '#78442e', 2)
    line(x, y, x - 2, y - 10, '#ffb965')
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3
      const dx = Math.round(8 * Math.cos(a)),
        dy = Math.round(5 * Math.sin(a))
      line(x - 2, y - 10, x + dx - 2, y - 10 + dy, '#12584c', 3)
      line(x - 2, y - 11, x + dx - 2, y - 11 + dy, '#27945b', 2)
      line(x - 2, y - 12, x + dx - 3, y - 12 + dy, '#a4ce49')
    }
  }
  function house(x: number, y: number, w: number, h: number, roof: string) {
    box(x + 3, y + 4, w + 2, h + 3, '#11243a55')
    box(x, y, w, h + 4, '#503843')
    box(x + 1, y + 1, w - 2, h + 2, '#d89959')
    box(x - 1, y, w + 2, h, roof)
    box(x - 1, y, w + 2, 2, light)
    box(x - 1, y + h - 2, w + 2, 2, '#00000039')
    box(x + 2, y + 2, w - 4, 1, '#ffffff70')
    for (let i = 2; i < w - 2; i += 5) box(x + i, y + h, 3, 2, dark)
  }
  function lighthouse(x: number, y: number) {
    oval(x + 5, y + 3, 10, 4, '#713d3355')
    oval(x, y, 9, 4, dark)
    for (let j = 0; j < 5; j++) {
      const w = 6 - Math.floor(j / 2)
      box(x - w, y - j * 5 - 5, w * 2 + 1, 5, j % 2 ? red : light)
      box(x + w - 2, y - j * 5 - 5, 3, 5, '#44273844')
    }
    box(x - 7, y - 27, 15, 3, dark)
    box(x - 4, y - 33, 9, 6, dark)
    box(x - 3, y - 32, 6, 4, '#ffee7a')
    box(x - 6, y - 35, 13, 3, red)
    box(x - 3, y - 37, 7, 2, amber)
    line(x, y - 38, x, y - 42, dark)
  }
  function bridge(y: number, rail: boolean) {
    box(0, y + 4, 320, 14, '#14283960')
    box(0, y - 5, 320, 18, dark)
    box(0, y - 4, 320, 15, rail ? '#a47754' : '#5e6074')
    for (let i = 0; i < 320; i += rail ? 4 : 10)
      box(i, y, rail ? 2 : 4, rail ? 9 : 1, rail ? '#5b4241' : light)
    if (rail) {
      box(0, y + 1, 320, 1, '#d9e7db')
      box(0, y + 6, 320, 1, '#d9e7db')
    }
    for (let j = 0; j < 2; j++) {
      const top = y - 5 + 15 * j
      box(69, top, 182, 2, '#a33832')
      for (let i = 70; i <= 250; i += 12) {
        line(i, top, i + 6, top - 7, red, 2)
        line(i + 6, top - 7, i + 12, top, amber, 2)
      }
      box(70, top - 7, 182, 1, amber)
      for (const x of [70, 244]) {
        box(x, top - 15, 6, 19, red)
        box(x, top - 15, 2, 18, amber)
        box(x, top - 16, 6, 2, light)
      }
    }
  }
  if (level === 0) {
    for (const [x, y, a, b] of islands) {
      for (let i = 0; i < (a * b) / 9; i++) {
        const dx = rand() - 0.5,
          dy = rand() - 0.5
        oval(
          Math.round(x + dx * a * 1.26),
          Math.round(y + dy * b * 1.24),
          2 + int(4),
          2 + int(3),
          ['#236a4c', '#3b9351', '#659e42'][int(3)],
        )
      }
      for (let i = 0; i < a / 4; i++)
        palm(x + int(a) - Math.floor(a / 2), y + int(b) - Math.floor(b / 2))
    }
    for (const [x, y] of [
      [49, 67],
      [218, 140],
      [161, 368],
      [191, 487],
    ]) {
      box(x, y + 2, 54, 8, '#263a4977')
      for (let i = 0; i < 54; i += 3) box(x + i, y, 3, 7, i % 2 ? '#ba7141' : '#da935c')
      for (let i = 0; i <= 48; i += 12) for (const j of [-1, 6]) box(x + i, y + j, 3, 3, '#643a2e')
    }
    lighthouse(47, 61)
    lighthouse(261, 151)
    lighthouse(121, 370)
    for (const [x, y] of [
      [4, 72],
      [284, 103],
      [286, 123],
      [145, 337],
      [265, 473],
      [276, 496],
    ])
      house(x, y, 19, 13, '#da5b39')
  } else if (level === 1) {
    for (let i = 0; i < 110; i++) {
      const x = int(320),
        y = int(height)
      if (Math.abs(x - river(y)) < 100) continue
      const c = ['#cbb34e', '#b5bd53', '#9bc559', '#61974b'][int(4)]
      box(x, y, 25, 24, c)
      for (let j = 0; j < 22; j += 4) box(x + j, y, 2, 24, '#674b232b')
    }
    for (let i = 0; i < 180; i++) {
      const x = int(320),
        y = int(height)
      if (Math.abs(x - river(y)) > 74) pine(x, y)
    }
    for (const x of [4, 248])
      for (const y of [38, 217, 421])
        for (let j = 0; j < 3; j++)
          house(x + 20 * j, y + int(15), 16, 11, [red, '#4c7793', '#cd6240'][j])
    bridge(113, true)
    bridge(370, true)
  } else if (level === 2 || hot) {
    for (let i = 0; i < 100; i++) {
      const x = int(320),
        y = int(height),
        r = 3 + int(15)
      if (Math.abs(x - river(y)) < 78) continue
      for (let j = r; j >= 0; j--)
        oval(
          x,
          y - j,
          r,
          Math.ceil(r * 0.55),
          hot
            ? ['#211932', '#432639', '#652c34'][j % 3]
            : ['#843436', '#a44532', '#b75b30'][Math.floor(j / 3) % 3],
        )
      oval(x, y - r - 1, r, Math.ceil(r * 0.55), hot ? '#71404a' : '#fdcf77')
      oval(x, y - r - 2, r - 2, Math.ceil(r * 0.42), hot ? '#412237' : '#e99346')
      if (!hot && i % 3 === 0) {
        const t = y - r - 2
        box(x, t - 10, 3, 11, '#215c43')
        box(x - 3, t - 5, 8, 2, '#215c43')
        box(x - 4, t - 8, 2, 5, '#397757')
        box(x + 5, t - 8, 2, 5, '#397757')
      }
    }
    if (hot) {
      for (const y of [26, 195, 405])
        for (const x of [6, 247]) {
          box(x, y, 65, 82, '#171b2d')
          box(x + 2, y + 2, 61, 76, '#55526a')
          for (let j = 0; j < 6; j++) box(x + 4, y + 5 + j * 12, 57, 2, '#312c40')
          for (const dx of [16, 48])
            for (const dy of [18, 57]) {
              oval(x + dx, y + dy, 13, 13, '#272238')
              oval(x + dx, y + dy, 10, 10, '#837381')
              oval(x + dx, y + dy, 8, 8, '#413446')
              oval(x + dx, y + dy, 5, 5, '#dd4a21')
              oval(x + dx, y + dy, 3, 3, '#ffd471')
            }
        }
    }
    bridge(124, false)
    bridge(410, false)
  } else if (city) {
    for (const x of [-1, 220]) {
      for (let y = 0; y < height; y += 47) {
        for (let j = 0; j < 3; j++) {
          const left = x + 34 * j,
            w = 24 + int(5),
            h = 8 + int(17)
          box(left + 3, y + 8, w, 29, '#111831')
          box(left, y - h, w, 28 + h, '#18213a')
          for (let k = 0; k < h; k += 4)
            for (let m = 2; m < w - 2; m += 4)
              box(left + m, y + 29 - h + k, 2, 2, rand() > 0.45 ? '#f7ac68' : '#486da5')
          box(left, y - h, w, 28, ['#42547e', '#344671', '#394069'][int(3)])
          box(left + 2, y - h + 2, w - 4, 24, '#293357')
          box(left + 4, y - h + 4, 8, 10, '#576895')
          box(left + 2, y - h + 25, w - 4, 1, rand() > 0.5 ? '#e96898' : '#76e4de')
        }
      }
    }
    bridge(96, false)
    bridge(345, false)
  } else {
    for (let i = 0; i < 46; i++) {
      const x = int(320),
        y = int(height)
      if (Math.abs(x - river(y)) < 86) continue
      const r = 20 + int(30)
      for (let j = 0; j < r; j++) {
        const w = j * 0.8,
          edge = int(4)
        box(x - w, y + j - r, w * 2 + 1, 1, '#7496b6')
        box(x - w, y + j - r, w + edge, 1, j < r * 0.46 + edge ? '#f6faf9' : '#bcd3e2')
        box(x - j * 0.33, y + j - r, edge + 1, 1, '#fff')
      }
    }
    for (let i = 0; i < 215; i++) {
      const x = int(320),
        y = int(height)
      if (Math.abs(x - river(y)) > 75) pine(x, y)
    }
    for (const y of [110, 449])
      for (const x of [25, 264]) {
        house(x, y, 21, 12, '#b74532')
        house(x + 20, y + 18, 19, 10, red)
        line(x + 7, y - 4, x + 7, y - 37, dark)
        oval(x + 7, y - 33, 9, 6, '#465f88')
        oval(x + 6, y - 35, 8, 5, '#e7f9fc')
      }
  }
  function render(g: G, time: number) {
    const dy = Math.floor(time * (15 + level * 1.3)) % height
    g.save()
    g.scale(3, 3)
    g.drawImage(tile, 0, dy - height)
    g.drawImage(tile, 0, dy)
    const { box, oval, line } = pixels(g)
    if (level === 0 || city) {
      for (let i = 0; i < 6; i++) {
        const x = city ? 125 + ((i * 34) % 66) : [114, 198, 217, 155, 82, 168][i]
        const y = Math.floor((100 * i + time * 7) % 620) - 26
        for (let j = 0; j < 12; j++)
          box(x - 1 - j * 0.4, y + 8 + j, 2 + j * 0.8, 1, j % 2 ? '#dcffff63' : '#d8fffa42')
        oval(x + 2, y + 2, 5, 10, '#0d304f6e')
        oval(x, y, 4, 10, light)
        box(x - 3, y - 4, 7, 11, red)
        box(x - 2, y - 3, 5, 4, dark)
        box(x - 2, y + 1, 5, 3, '#ebe5d9')
      }
    }
    if (level === 1 || city || level === 2) {
      for (const road of city ? [96, 345] : level === 1 ? [113, 370] : [124, 410]) {
        const y = (dy + road) % height
        for (let j = 0; j < 6; j++) {
          const x = ((time * (city ? 39 : 23) - j * (city ? 61 : 20) + 480) % 460) - 80
          const w = city ? 9 : 18
          box(x, y - 1, w, 9, dark)
          box(x, y - 3, w, 7, j ? (city ? '#8cb8de' : '#cc4a36') : '#d88941')
          box(x + 1, y - 2, w - 2, 3, j % 2 ? light : '#ffc964')
          box(x + 2, y + 2, w - 4, 1, '#282b46')
        }
      }
    }
    if (level === 4 || hot) {
      for (let i = 0; i < 76; i++) {
        const x = (i * 51 + 9 * Math.sin(time + i)) % 320,
          y = (i * 61 + time * (hot ? -16 : 35) + 18800) % 188
        box(x, y, i % 3 ? 1 : 2, 2, hot ? '#ffc04e' : '#ffffffca')
      }
    }
    if (!city && !hot) {
      for (let i = 0; i < 7; i++) {
        const x = ((i * 167 + time * 3) % 410) - 48,
          y = ((i * 79 + time * 26) % 269) - 40
        for (let j = 0; j < 9; j++) {
          oval(x + j * 5, y + Math.floor(4 * Math.sin(j + i)), 5 + (j % 3), 4 + (j % 3), '#fafaff4a')
        }
      }
    }
    g.restore()
  }
  return render
}
