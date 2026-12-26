import { aircraft, colors } from './training'
// Half silhouettes are reflected along the fuselage.
const plane = [
  '            O',
  '           OYR',
  '          ORWR',
  '          ORRW',
  '         OWWRR',
  '    OOOOOORRRW',
  ' OOOORRWWROBBB',
  'ORRRWRRWWROBGL',
  'OYYYWRRWWROBGL',
  'ORRRWRRRRROBBB',
  ' OOOOOORRROWRW',
  '       OOORRRW',
  '         OWWRW',
  '          ORRW',
  '          ORRW',
  '          ORWW',
  '       OOORRRW',
  '      ORRWRRRW',
  '      OYYWRRRO',
  '       OOOOOOO',
]
const fighter = [
  '         O',
  '        ORY',
  '       OWRR',
  '   O   ORRR',
  '  ORR OOWRR',
  ' OWRRROOBBG',
  'OWRWRRROBLG',
  'OWRWRRRRBBB',
  ' OYROOOOOYR',
  '  OO   ORRW',
  '        ORW',
  '     OOORRR',
  '     OWWRYR',
  '      OOOOR',
  '         OO',
]
export function sprite(kind: number, ship = 0, paint = 0) {
  const design = kind === 0 ? plane : fighter
  const image = document.createElement('canvas')
  const w = kind === 0 ? 13 : 10
  image.width = w * 2 + 1
  image.height = design.length
  const g = image.getContext('2d')!
  const palette: Record<string, string> = {
    O: '#162735',
    W: '#fff4d9',
    R: ['#f54f2a', '#535b68', '#782d52'][kind],
    Y: kind === 1 ? '#fb874c' : '#ffbb45',
    B: '#24394b',
    L: '#c4f7fc',
    G: '#4c99ae',
  }
  if (!kind) {
    palette.R = colors[paint] || aircraft[ship].body
    palette.Y = aircraft[ship].trim
    if (ship === 3) palette.W = '#cbc2ff'
  }
  design.forEach((row, y) =>
    Array.from(row).forEach((ch, x) => {
      if (!palette[ch]) return
      g.fillStyle = palette[ch]
      g.fillRect(x, y, 1, 1)
      if (x !== w) {
        g.fillStyle = palette[ch]
        g.fillRect(w * 2 - x, y, 1, 1)
      }
    }),
  )
  if (!kind && ship) {
    for (const side of [1, -1]) {
      const plot = (x: number, y: number, c: string) => {
        g.fillStyle = palette[c]
        g.fillRect(w + side * x, y, 1, 1)
      }
      if (ship === 1 || ship === 3) {
        for (let i = 0; i < 8; i++) {
          plot(6 + i, 9 + i, 'O')
          plot(6 + i, 8 + i, 'R')
          plot(6 + i, 7 + i, 'Y')
          if (i > 2) g.clearRect(w + side * (6 + i), 5, 1, i + 1)
        }
      }
      if (ship === 2 || ship === 3) {
        for (let i = 1; i <= 13; i++) {
          plot(6, i, 'O')
          plot(5, i, 'O')
          plot(7, i, 'O')
          if (i > 1) plot(6, i, i > 10 ? 'Y' : i < 5 ? 'W' : 'R')
        }
      }
    }
  }
  return image
}
