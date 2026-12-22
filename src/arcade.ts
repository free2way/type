// Gameplay uses logical pixels. The terrain is cached at a third of that resolution.
export const W = 960,
  H = 564
export const stages = ['海岛巡航', '峡谷突围', '极地决战']
export type Status = 'idle' | 'playing' | 'paused' | 'won' | 'lost'
export type Hud = {
  status: Status
  score: number
  hp: number
  kills: number
  goal: number
  keys: string[]
}
type Point = { x: number; y: number }
type Enemy = Point & {
  home: number
  word: string
  typed: number
  tag: number
  age: number
  boss: boolean
  wait: number
}
type Shot = Point & { vx: number; vy: number; enemy?: boolean; to?: Enemy }
type Spark = Point & { vx: number; vy: number; life: number; ink: string }
const colors = [
  [
    '#287f99',
    '#328fa6',
    '#48a8b2',
    '#67c3bd',
    '#a3ddc7',
    '#ffe5a6',
    '#e3b976',
    '#93b872',
    '#5d965d',
    '#37715b',
    '#2a5750',
  ],
  [
    '#395776',
    '#476783',
    '#547488',
    '#739097',
    '#aaa998',
    '#eab079',
    '#d98b54',
    '#c67546',
    '#a9553e',
    '#843e36',
    '#5e3640',
  ],
  [
    '#28517d',
    '#2f618e',
    '#3878a6',
    '#529cc0',
    '#7ebfd6',
    '#c3e5e9',
    '#f5f7f5',
    '#daeaf1',
    '#9fc5dc',
    '#7598b6',
    '#496986',
  ],
]
function terrain(level: number) {
  const tile = document.createElement('canvas')
  tile.width = W / 3
  tile.height = (H * 2) / 3
  const g = tile.getContext('2d')!,
    p = colors[level]
  let seed = 135 + level
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const land = [
    [26, 58, 42, 56],
    [308, 156, 49, 77],
    [63, 275, 48, 36],
    [282, 320, 26, 28],
    [186, 9, 21, 14],
    [153, 220, 18, 23],
  ]
  for (let y = 0; y < tile.height; y++)
    for (let x = 0; x < tile.width; x++) {
      const u = x + 5 * Math.sin(y / 9) + 2 * Math.cos((x + y) / 4),
        v = y + 3 * Math.sin(x / 6) + 2 * Math.sin(y / 4)
      let d = 10
      for (const [cx, cy, a, b] of land) {
        const delta = Math.abs(v - cy)
        d = Math.min(d, Math.hypot((u - cx) / a, Math.min(delta, tile.height - delta) / b))
      }
      d += rand() * 0.048
      let c =
        d < 0.7
          ? 8
          : d < 0.79
            ? 7
            : d < 0.84
              ? 6
              : d < 0.93
                ? 5
                : d < 1
                  ? 4
                  : d < 1.21
                    ? 3
                    : d < 1.5
                      ? 2
                      : d < 2.4
                        ? 1
                        : 0
      if (c === 8) c = rand() < 0.3 ? 9 : 8
      g.fillStyle = p[c]
      g.fillRect(x, y, 1, 1)
    }
  for (let i = 0; i < 1700; i++) {
    const x = Math.floor(rand() * 320),
      y = Math.floor(rand() * tile.height)
    g.fillStyle = rand() > 0.3 ? '#f9ffff22' : '#19516b29'
    g.fillRect(x, y, 1 + Math.floor(rand() * 7), 1)
  }
  for (const [cx, cy, a, b] of land) {
    for (let i = 0; i < (a * b) / 14; i++) {
      const x = Math.floor(cx + (rand() - 0.5) * a),
        y = Math.floor(cy + (rand() - 0.5) * b)
      g.fillStyle = p[10]
      g.fillRect(x, y + 1, 4, 3)
      g.fillStyle = p[9]
      g.fillRect(x - 1, y, 4, 3)
      g.fillStyle = p[7]
      g.fillRect(x, y, 2, 1)
    }
  }
  return tile
}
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
function sprite(kind: number) {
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
  return image
}
export function createGame(
  canvas: HTMLCanvasElement,
  level: number,
  words: string[],
  update: (h: Hud) => void,
  play: (s: 'shot' | 'win' | 'boom' | 'miss') => void,
) {
  const g = canvas.getContext('2d')!,
    tile = terrain(level),
    sprites = [0, 1, 2].map(sprite)
  g.imageSmoothingEnabled = false
  const goal = [10, 14, 9][level]
  let status: Status = 'idle',
    hp = 5,
    score = 0,
    kills = 0,
    spawned = 0,
    time = 0,
    next = 0,
    invincible = 0,
    cooldown = 0
  let enemies: Enemy[] = [],
    bullets: Shot[] = [],
    sparks: Spark[] = []
  const player = { x: W / 2, y: H - 67 }
  const held = new Set<string>()
  const active = () => enemies.filter((e) => e.typed < e.word.length)
  const publish = () =>
    update({ score, hp, kills, status, goal, keys: [...new Set(active().map((e) => e.word[e.typed]))] })
  const letter = (s: string) => s[Math.floor(Math.random() * s.length)]
  function spawn() {
    const boss = spawned === goal - 1
    const pool = level === 0 ? 'ASDFJKL' : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    const word = boss
      ? ['FLASH', 'SKYLINE', 'EXPLORE'][level]
      : level === 2
        ? letterWord()
        : letter(pool)
    const available = [120, 300, 480, 660, 840].filter((x) =>
      enemies.every((e) => e.y > 175 || Math.abs(e.x - x) > 115),
    )
    const home = boss ? W / 2 : (available[Math.floor(Math.random() * available.length)] ?? W / 2)
    enemies.push({ x: home, y: 12, home, boss, word, typed: 0, age: 0, tag: spawned, wait: 2.9 })
    spawned++
    publish()
  }
  function letterWord() {
    return words[Math.floor(Math.random() * words.length)].toUpperCase()
  }
  function explode(p: Point, n = 26) {
    for (let i = 0; i < n; i++) {
      const angle = Math.random() * Math.PI * 2,
        r = 20 + Math.random() * 160
      sparks.push({
        ...{ x: p.x, y: p.y },
        vx: r * Math.cos(angle),
        vy: r * Math.sin(angle),
        life: 0.12 + Math.random() * 0.35,
        ink: ['#ff762f', '#ffbd39', '#fff7c5', '#3a3437'][i % 4],
      })
    }
  }
  function hit(e: Enemy) {
    if (!enemies.includes(e)) return
    explode(e, e.boss ? 100 : 26)
    play('boom')
    enemies = enemies.filter((other) => other !== e)
    kills++
    score += e.boss ? 1000 : e.word.length * 100
    if (kills === goal) {
      status = 'won'
      play('win')
    }
    publish()
  }
  function harm() {
    if (invincible > 0) return
    hp--
    invincible = 1.1
    explode(player)
    play('boom')
    if (hp <= 0) status = 'lost'
    publish()
  }
  function fire(key: string) {
    if (status !== 'playing') return
    const e = active().find((obj) => obj.word[obj.typed] === key)
    if (key !== ' ' && !e) {
      play('miss')
      return
    }
    if (e) e.typed++
    bullets.push({ x: player.x, y: player.y - 30, vx: 0, vy: -730, to: e })
    play('shot')
    publish()
  }
  function setStatus(s: Status) {
    if (s === 'playing' && status !== 'paused') {
      hp = 5
      score = kills = spawned = next = cooldown = invincible = 0
      bullets = []
      enemies = []
      sparks = []
      player.x = W / 2
      player.y = H - 67
    }
    status = s
    held.clear()
    publish()
  }
  function pause() {
    if (status === 'playing') setStatus('paused')
  }
  function tick(dt: number) {
    if (status === 'paused') return
    time += dt
    sparks = sparks.filter((p) => {
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.life -= dt
      return p.life > 0
    })
    if (status !== 'playing') return
    cooldown -= dt
    invincible -= dt
    next -= dt
    if (next <= 0 && spawned < goal && (spawned < goal - 1 || !enemies.length)) {
      spawn()
      next = [1.55, 1.22, 3.1][level]
    }
    player.x = Math.max(
      42,
      Math.min(
        W - 42,
        player.x + (Number(held.has('ArrowRight')) - Number(held.has('ArrowLeft'))) * dt * 360,
      ),
    )
    player.y = Math.max(
      200,
      Math.min(
        H - 36,
        player.y + (Number(held.has('ArrowDown')) - Number(held.has('ArrowUp'))) * dt * 330,
      ),
    )
    if (held.has(' ') && cooldown <= 0) {
      fire(' ')
      cooldown = 0.16
    }
    for (const e of enemies) {
      e.age += dt
      e.y += dt * (e.boss ? Math.max(0, 190 - e.y) : [65, 84, 46][level])
      e.x = e.home + Math.sin(e.age * 1.5 + e.tag) * (e.boss ? 270 : level === 1 ? 82 : 42)
      e.wait -= dt
      if (e.wait <= 0 && e.y < player.y - 100 && (e.boss || level > 0)) {
        e.wait = e.boss ? 1.75 : 3.4
        const a = Math.atan2(player.y - e.y, player.x - e.x)
        for (const angle of e.boss ? [a - 0.35, a, a + 0.35] : [a]) {
          bullets.push({
            x: e.x,
            y: e.y + 22,
            vx: 135 * Math.cos(angle),
            vy: 135 * Math.sin(angle),
            enemy: true,
          })
        }
      }
      if (e.y > H + 28 || (!e.boss && Math.hypot(e.x - player.x, e.y - player.y) < 42)) {
        enemies = enemies.filter((other) => other !== e)
        spawned--
        harm()
        publish()
      }
    }
    bullets = bullets.filter((b) => {
      if (b.to) {
        if (!enemies.includes(b.to)) return false
        const dx = b.to.x - b.x,
          dy = b.to.y - b.y,
          d = Math.hypot(dx, dy)
        if (d < Math.max(dt * 1250, 25)) {
          if (b.to.typed === b.to.word.length) hit(b.to)
          else explode(b.to, 6)
          return false
        }
        b.vx = (dx / d) * 1200
        b.vy = (dy / d) * 1200
      } else if (b.enemy) {
        if (Math.hypot(player.x - b.x, player.y - b.y) < 26) {
          harm()
          return false
        }
      } else {
        const e = enemies.find(
          (o) => Math.abs(o.x - b.x) < (o.boss ? 54 : 31) && Math.abs(o.y - b.y) < 30,
        )
        if (e) {
          if (++e.typed >= e.word.length) hit(e)
          else {
            explode(e, 5)
            publish()
          }
          return false
        }
      }
      b.x += b.vx * dt
      b.y += b.vy * dt
      return b.to || (b.y > 0 && b.y < H && b.x > 0 && b.x < W)
    })
  }
  function drawPlane(x: number, y: number, kind: number) {
    const img = sprites[kind],
      scale = kind === 0 ? 3 : kind === 1 ? 3 : 6,
      w = img.width * scale,
      h = img.height * scale
    g.save()
    g.translate(Math.round(x), Math.round(y))
    if (kind) g.rotate(Math.PI)
    const rect = (x: number, y: number, w: number, h: number, c: string) => {
      g.fillStyle = c
      g.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h))
    }
    rect(-4, h * 0.35, 8, 18 + 5 * Math.sin(time * 28), '#ff9832')
    rect(-2, h * 0.32, 4, 14, '#fff7ba')
    g.drawImage(img, Math.floor(-w / 2), Math.floor(-h / 2), w, h)
    const rotor = w * (0.18 + 0.14 * Math.sin(time * 58))
    rect(-rotor, -h / 2, rotor * 2, 3, '#fbfaf2bd')
    rect(-3, -h / 2 - 2, 6, 6, '#ffcf55')
    g.restore()
  }
  function enemy(x: number, y: number, word: string, done = 0, boss = false) {
    drawPlane(x, y, boss ? 2 : 1)
    if (done === word.length) return
    const width = word.length * 19 + 20,
      top = y + (boss ? 54 : 30)
    g.fillStyle = '#172738'
    g.fillRect(x - width / 2 - 3, top - 3, width + 6, 38)
    g.fillStyle = '#fff4d9'
    g.fillRect(x - width / 2, top, width, 32)
    g.font = 'bold 25px monospace'
    g.textAlign = 'center'
    Array.from(word).forEach((ch, i) => {
      g.fillStyle = i < done ? '#b8b39f' : i === done ? '#d53716' : '#172738'
      g.fillText(ch, x + (i - (word.length - 1) / 2) * 19, top + 24)
    })
  }
  function draw() {
    const offset = Math.floor((time * 45) % (H * 2))
    g.drawImage(tile, 0, offset - 2 * H, W, H * 2)
    g.drawImage(tile, 0, offset, W, H * 2)
    for (let i = 0; i < 48; i++) {
      g.fillStyle = '#faffff59'
      g.fillRect((i * 241) % W, (i * 133 + time * 72) % H, 5 + 5 * Math.sin(i + time * 4), 2)
    }
    if (status === 'idle') {
      enemy(126, 113 + 12 * Math.sin(time), 'F')
      enemy(806, 150 + 14 * Math.cos(time), 'J')
      enemy(304, 70 + 10 * Math.cos(time), 'A')
      enemy(641, 68 + 13 * Math.sin(time), 'L')
    }
    enemies.forEach((e) => enemy(e.x, e.y, e.word, e.typed, e.boss))
    for (const b of bullets) {
      g.save()
      g.translate(b.x, b.y)
      g.rotate(Math.atan2(b.vy, b.vx))
      g.fillStyle = b.enemy ? '#e73124' : '#ffa829'
      g.fillRect(-10, -5, 20, 10)
      g.fillStyle = '#fffcca'
      g.fillRect(-6, -2, 14, 4)
      g.restore()
    }
    if (invincible <= 0 || Math.floor(time * 12) % 2 === 0) drawPlane(player.x, player.y, 0)
    for (const p of sparks) {
      g.fillStyle = p.ink
      g.fillRect(p.x, p.y, p.life * 26, p.life * 26)
    }
  }
  function keyDown(e: KeyboardEvent) {
    if (document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return
    if (e.key === 'Enter' && document.activeElement?.matches('button:focus-visible')) return
    if (e.key === 'Escape' || e.key === 'Enter') {
      if (e.repeat) return
      e.preventDefault()
      if (status === 'playing') pause()
      else if (status === 'paused' || e.key === 'Enter') setStatus('playing')
      return
    }
    if (status !== 'playing') return
    if (e.key.startsWith('Arrow') || e.key === ' ') {
      e.preventDefault()
      held.add(e.key)
      if (e.key === ' ' && cooldown <= 0) {
        fire(' ')
        cooldown = 0.16
      }
    } else if (!e.repeat && /^[a-z]$/i.test(e.key)) fire(e.key.toUpperCase())
  }
  function keyUp(e: KeyboardEvent) {
    held.delete(e.key)
  }
  let frame = 0,
    last = performance.now()
  function loop(now: number) {
    tick(Math.min((now - last) / 1000, 0.04))
    last = now
    draw()
    frame = requestAnimationFrame(loop)
  }
  frame = requestAnimationFrame(loop)
  publish()
  window.addEventListener('keydown', keyDown)
  window.addEventListener('keyup', keyUp)
  window.addEventListener('blur', pause)
  return {
    setStatus,
    pause,
    fire,
    move: (x: number) => {
      if (status === 'playing') player.x = Math.max(42, Math.min(W - 42, x))
    },
    stop() {
      cancelAnimationFrame(frame)
      window.removeEventListener('keydown', keyDown)
      window.removeEventListener('keyup', keyUp)
      window.removeEventListener('blur', pause)
    },
  }
}
