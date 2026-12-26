import { landscape } from './landscape'
import { scenes } from './mission'
import { aircraft, colors } from './training'

type G = CanvasRenderingContext2D
const tau = 2 * Math.PI
export function glow(g: G, x: number, y: number, r: number, color: string) {
  const p = g.createRadialGradient(x, y, 0, x, y, r)
  p.addColorStop(0, color)
  p.addColorStop(1, color.slice(0, 7) + '00')
  g.fillStyle = p
  g.fillRect(x - r, y - r, 2 * r, 2 * r)
}
function layer(w: number, h: number) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  return canvas.getContext('2d')!
}
export function environment(map: number, retro: boolean) {
  if (retro && map < 6) return landscape(map)
  const img = new Image()
  let tile: HTMLCanvasElement | null = null
  const speed = [25, 38, 28, 45, 24, 35, 29, 46, 20, 32][map]
  // Overlap the ends of the painted landscape for a continuous scrolling ground layer.
  img.onload = () => {
    const w = retro ? 320 : 1440,
      h = Math.round((w * img.height) / img.width),
      fade = Math.round(h * 0.12)
    const t = layer(w, h - fade)
    t.drawImage(img, 0, 0, w, h)
    const mask = t.createLinearGradient(0, 0, 0, fade)
    mask.addColorStop(0, '#0000')
    mask.addColorStop(1, '#000')
    t.globalCompositeOperation = 'destination-in'
    t.fillStyle = mask
    t.fillRect(0, 0, w, h)
    t.globalCompositeOperation = 'destination-over'
    t.drawImage(img, 0, fade - h, w, h)
    tile = t.canvas
  }
  img.src = scenes[map]
  const cloud = layer(380, 160)
  for (let j = 0; j < 26; j++)
    glow(
      cloud,
      80 + 220 * Math.sin(j * 21) ** 2,
      75 + 23 * Math.sin(j * 14),
      36 + 24 * Math.cos(j * 6),
      '#fffdf449',
    )
  function draw(g: G, t: number) {
    g.save()
    g.fillStyle = '#193449'
    g.fillRect(0, 0, 960, 564)
    if (tile) {
      const width = Math.max(960, (570 * tile.width) / tile.height)
      const height = (tile.height / tile.width) * width
      const scroll = (t * speed) % height
      for (let y = scroll - height; y < 564; y += height)
        g.drawImage(tile, (960 - width) / 2, y, width, height + 1)
    }
    const night = [3, 5, 8, 9].includes(map)
    if (!night) {
      for (let i = 0; i < 4; i++) {
        g.globalAlpha = map === 7 ? 0.49 : 0.25
        g.drawImage(
          cloud.canvas,
          ((i * 547 + 13 * t) % 1300) - 320,
          ((i * 231 + t * (68 + 13 * i)) % 800) - 188,
        )
      }
      g.globalAlpha = 1
    }
    if (map === 7 && t % 7 < 0.14) {
      g.fillStyle = '#e0f4ff47'
      g.fillRect(0, 0, 960, 564)
      g.strokeStyle = '#e3ffff'
      g.lineWidth = 3
      g.beginPath()
      for (let j = 0; j < 12; j++)
        g.lineTo((Math.floor(t / 7) % 2 ? 120 : 810) + 28 * Math.sin(j * 40) + j * 3, j * 31)
      g.stroke()
    }
    const rain = map === 7,
      sand = map === 2,
      hot = map === 5
    g.fillStyle = [
      '#ddffff',
      '#fffdc9',
      '#ffdf9d',
      '#57ecff',
      '#f3ffff',
      '#ffbe4c',
      '#ffe7b0',
      '#b9d7ff',
      '#d6fbff',
      '#52ffbb',
    ][map]
    for (let i = 0; i < (rain ? 135 : 70); i++) {
      g.globalAlpha = 0.29 + 0.44 * Math.sin(i * 32 + t * 2) ** 2
      let x = (((i * 271.5 + t * (sand ? 118 : rain ? -98 : 5)) % 976) + 976) % 976
      let y =
        ((((i * 147.9 + t * (rain ? 560 : hot ? -48 : map === 4 ? 82 : speed) + 15 * Math.sin(i + t)) %
          600) +
          600) %
          600) -
        16
      if (map === 0 || map === 6) {
        if (x < 300 || x > 665) continue
        g.fillRect(x, y, 3 + 5 * Math.sin(t * 3 + i), 1.6)
      } else if (rain || sand || map === 3 || map === 9) {
        g.fillRect(x, y, sand ? 13 : 1.4, rain ? 23 : sand ? 1 : 8)
      } else {
        g.beginPath()
        g.arc(x, y, 1 + (i % 3) * 0.57, 0, tau)
        g.fill()
      }
    }
    g.globalAlpha = 1
    if (map === 4 || map === 5 || map === 9)
      glow(g, 150 + 85 * Math.sin(t), 310, 300, hot ? '#ff751e45' : '#31ffb433')
    if (map === 8) {
      for (let i = 0; i < 6; i++) {
        const x = ((66 + i * 385 + t * 14) % 1070) - 50,
          y = ((100 + i * 129 + t * 93) % 710) - 80
        g.save()
        g.translate(x, y)
        g.rotate(t * 0.6 + i)
        g.fillStyle = '#25213d'
        g.strokeStyle = '#938cb4'
        g.lineWidth = 2
        g.beginPath()
        for (let k = 0; k < 9; k++) {
          const r = (i + 2) * (4 + Math.sin(k * 12 + i))
          g.lineTo(Math.sin((k * tau) / 9) * r, Math.cos((k * tau) / 9) * r)
        }
        g.closePath()
        g.fill()
        g.stroke()
        g.restore()
      }
    }
    g.restore()
  }
  return draw
}

export type Model = 'player' | 'scout' | 'fighter' | 'heavy' | 'cargo' | 'elite' | 'armor' | 'boss'
export function airframe(kind: Model, map: number, ship: number, phase = 0, paint = 0) {
  const boss = kind === 'boss',
    hero = kind === 'player',
    cargo = kind === 'cargo'
  const body = hero
    ? colors[paint] || aircraft[ship].body
    : boss
      ? [
          '#cd4340',
          '#30604b',
          '#c17d27',
          '#9b3faa',
          '#417fbf',
          '#d7421c',
          '#405067',
          '#4050ad',
          '#636591',
          '#327961',
        ][map]
      : {
          scout: '#30536d',
          fighter: '#4a6094',
          heavy: '#663c59',
          cargo: '#299985',
          elite: '#db7922',
          armor: '#676479',
        }[kind]
  const trim = hero
    ? aircraft[ship].trim
    : boss
      ? ['#ffe280', '#ff993f', '#ff4053'][phase]
      : cargo
        ? '#bbffd3'
        : '#ffc958'
  const g = layer(540, 352)
  g.translate(270, 176)
  g.scale(4, 4)
  g.lineJoin = 'round'
  const outline = '#102137'
  function shape(d: string, color: string | CanvasGradient, line = 0.9) {
    const path = new Path2D(d)
    g.fillStyle = color
    g.fill(path)
    if (line) {
      g.strokeStyle = outline
      g.lineWidth = line
      g.stroke(path)
    }
  }
  function metal(a: number, b: number, ...colors: string[]) {
    const grad = g.createLinearGradient(a, 0, b, 0)
    colors.forEach((c, i) => grad.addColorStop(i / (colors.length - 1), c))
    return grad
  }
  const steel = metal(-8, 8, '#42576e', '#cce4ea', '#ffffff', '#91aec2', '#35506b')
  const wide = kind === 'heavy' || cargo || kind === 'armor'
  const swept =
    kind === 'elite' || (hero && (ship === 1 || ship === 3)) || (boss && [2, 3, 5, 7, 9].includes(map))
  for (const side of [-1, 1]) {
    g.save()
    g.scale(side, 1)
    if (boss && map === 6) {
      shape('M0 -40H36L46 -18V30L34 39H0Z', '#394d63', 1.5)
      shape('M5 -36H30V35H5Z', '#68798a')
      g.fillStyle = '#ffcd69'
      for (let y = -32; y < 35; y += 8) g.fillRect(16, y, 1, 5)
    }
    if (boss && map >= 8) {
      g.strokeStyle = trim
      g.lineWidth = 4
      g.beginPath()
      g.arc(0, 0, 36, -1.8, 1.8)
      g.stroke()
    }
    const foil = swept
      ? 'M4 -21L53 8L57 26L5 9Z'
      : wide
        ? 'M5 -15L55 -10L55 7L6 10Z'
        : 'M5 -17L46 -10Q56 -9 51 4L5 7Z'
    shape(foil, metal(1, 53, '#172841', body, body, '#fff2d6', body), 1.6)
    g.save()
    g.clip(new Path2D(foil))
    g.fillStyle = '#fff5d8'
    g.fillRect(32, -16, 5, 44)
    g.fillRect(39, -16, 1, 44)
    g.fillStyle = trim
    g.fillRect(48, -15, 10, 45)
    g.fillStyle = '#07153166'
    g.rotate(swept ? 0.32 : -0.045)
    g.fillRect(7, 1, 55, 8)
    g.restore()
    shape('M1 16L21 24L22 30L2 29Z', body, 1.3)
    if (wide || boss || (hero && ship >= 2)) {
      for (const x of boss ? [20, 39] : [22]) {
        g.save()
        g.translate(x, 0)
        if (boss && x === 39 && phase === 2) {
          g.restore()
          continue
        }
        shape('M-5 -17Q0 -29 5 -17L4 15L-4 15Z', metal(-5, 5, outline, body, '#f0e7d3', body, outline))
        g.fillStyle = trim
        g.fillRect(-4, -17, 8, 3)
        g.fillRect(-3, 14, 6, 3)
        g.restore()
      }
    }
    if (boss) {
      shape('M44 -6L54 -17L64 -4L58 19L44 16Z', body)
      g.fillStyle = trim
      g.fillRect(52, -14, 3, 24)
      glow(g, 54, 7, 10, trim)
    }
    g.restore()
  }
  shape('M0 -36Q12 -31 9 -4L4 28L0 34L-4 28L-9 -4Q-12 -31 0 -36Z', steel, 1.7)
  shape('M0 -34Q8 -32 9 -20H-9Q-8 -32 0 -34Z', body)
  shape(
    'M0 -17Q10 -16 5 4L0 12L-5 4Q-10 -16 0 -17Z',
    metal(-6, 6, '#194264', '#9ce9ff', '#2f799c', '#10233e'),
    1.6,
  )
  shape('M-6 -5L6 -5L6 -2L-6 -2Z', outline, 0)
  shape('M0 9L4 24L0 33L-3 25Z', body)
  if (boss) {
    g.fillStyle = trim
    g.beginPath()
    g.arc(0, -2, 7, 0, tau)
    g.fill()
    glow(g, 0, -2, 21, trim)
  }
  if (cargo) {
    g.fillStyle = '#fff'
    g.fillRect(-4, -5, 8, 3)
    g.fillRect(-1.5, -8, 3, 9)
  }
  return g.canvas
}
