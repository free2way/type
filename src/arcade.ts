import { aircraft, gloss, type OnAnswer } from './training'
import { speak, stopSpeech } from './sound'
import { sprite } from './pixel'
import { environment, airframe, glow, type Model } from './airspace'
import { maps, spelling, items, type Mission } from './mission'
import { flightAudio } from './flightAudio'
import { shuffled } from './course'

export const W = 960,
  H = 564
type Status = 'idle' | 'playing' | 'paused' | 'won' | 'lost'
export type Result = { score: number; accuracy: number; seconds: number }
export type Hud = {
  result: Result
  opponent: Result | null
  status: Status
  score: number
  hp: number
  kills: number
  goal: number
  keys: string[]
  targets: { word: string; typed: number }[]
  combo: number
  missed: string[]
  voiceError: string
  wave: number
  bombs: number
  phase: number
  buff: string
  peak: number
  drops: number
  hint: string
}
type Point = { x: number; y: number }
type Enemy = Point & {
  home: number
  word: string
  key: string
  typed: number
  age: number
  tag: number
  kind: Model
  boss: boolean
  wait: number
  phase: number
}
type Shot = Point & { vx: number; vy: number; enemy?: boolean; to?: Enemy; missile?: boolean }
type Spark = Point & { vx: number; vy: number; life: number; ink: string }
const tau = 2 * Math.PI
export function createGame(
  canvas: HTMLCanvasElement,
  mission: Mission,
  update: (h: Hud) => void,
  play: (s: 'shot' | 'win' | 'boom' | 'miss') => void,
  options: {
    listening: boolean
    ship: number
    paint: number
    retro: boolean
    volume: () => boolean
    rate: () => number
    answer: OnAnswer
    mistakes: () => Record<string, unknown>
    repeat: (key: string) => boolean
  },
) {
  const { map, rank, endless, revenge, duel, gauntlet } = mission
  const { listening, retro, answer } = options
  const reverse = mission.reverse && !listening,
    blind = listening || reverse
  const audio = flightAudio(map, options.volume)
  const g = canvas.getContext('2d')!,
    background = environment(map, retro),
    sprites = [0, 1, 2].map((i) => sprite(i, options.ship))
  const scale = retro ? 1 : 1.5
  canvas.width = W * scale
  canvas.height = H * scale
  g.scale(scale, scale)
  g.imageSmoothingEnabled = !retro
  let ship = aircraft[options.ship],
    dirty = true
  const art = new Map<string, HTMLCanvasElement>()
  function equip(i: number, paint = 0) {
    ship = aircraft[i]
    sprites[0] = sprite(0, i, paint)
    dirty = true
    if (!retro) art.set('player0', airframe('player', map, i, 0, paint))
  }
  equip(options.ship, options.paint)
  let opponent: Result | null = null,
    elapsed = 0,
    attempts = 0,
    hits = 0,
    shared: string[] = []
  const result = (): Result => ({
    score,
    accuracy: attempts ? Math.round((100 * hits) / attempts) : 0,
    seconds: Math.round(elapsed * 10) / 10,
  })
  const fresh = () => mission.targets(Object.keys(options.mistakes()))
  let pending = fresh(),
    goal = pending.length,
    combo = 0,
    peak = 0,
    missed = new Set<string>()
  let status: Status = 'idle',
    hp = 5,
    kills = 0,
    score = 0,
    time = 0,
    next = 0,
    invincible = 0,
    cooldown = 0,
    voiceError = ''
  let wave = 1,
    shield = 0,
    power = 0,
    bombs = 1,
    laser = 0,
    escort = 0,
    slow = 0,
    missiles = 0,
    autofire = 0,
    beam = 0,
    blast = 0,
    drops = 0
  let notices: { text: string; ttl: number }[] = [],
    bag = shuffled(items.map((_, i) => i))
  let enemies: Enemy[] = [],
    bullets: Shot[] = [],
    sparks: Spark[] = [],
    supplies: (Point & { age: number; id: number })[] = []
  let armored: Point | null = null,
    finale = 0
  const player = { x: W / 2, y: H - 67 },
    held = new Set<string>()
  const active = () => {
    const open = enemies.filter((e) => e.typed < e.word.length)
    const lock = open.find((e) => e.typed)
    return lock ? [lock] : open
  }
  const notice = (text: string) => {
    notices = [...notices.slice(-1), { text, ttl: 1.65 }]
  }
  function publish() {
    dirty = true
    const boss = enemies.find((e) => e.boss)
    update({
      status,
      opponent,
      result: result(),
      hp,
      score,
      kills,
      goal,
      combo,
      peak,
      wave,
      bombs,
      phase: boss ? boss.phase + 1 : 0,
      drops,
      buff: [
        shield && '盾 ×' + shield,
        power && '火力 ' + [1, 2, 3, 5][power],
        laser > 0 && '激光',
        slow > 0 && '减速',
        missiles > 0 && '导弹',
        escort > 0 && '僚机',
        combo >= 10 && '双倍',
      ]
        .filter(Boolean)
        .join(' · '),
      hint: reverse && active().length ? gloss(active()[0].key.toLowerCase()) : '',
      voiceError,
      missed: [...missed],
      targets: blind ? [] : active().map(({ word, typed }) => ({ word, typed })),
      keys: blind ? [] : [...new Set(active().map((e) => e.word[e.typed]))],
    })
  }
  function replay() {
    if (!blind || status !== 'playing' || !options.volume()) return
    const target = active()[0]
    if (!target) return
    speak(target.key.length === 1 ? target.key : target.key.toLowerCase(), options.rate(), () => {
      if (status === 'playing' && active()[0] === target && listening) {
        voiceError = '朗读失败，请检查英语语音或切换到拼写射击'
        pause()
      }
    })
  }
  function spawn() {
    const phase = 3 - pending.length,
      boss = phase >= 0
    if ((boss || armored) && enemies.length) return
    const key = pending[0],
      word = spelling(key)
    if (enemies.some((e) => e.word[e.typed] === word[0])) return
    const space = [190, 480, 770].filter((x) =>
      enemies.every(
        (e) => Math.abs(x - e.home) > Math.max(180, (word.length + e.word.length) * 9 + 102),
      ),
    )
    if (!space.length) return
    const index = kills + enemies.length
    const elite = revenge && options.repeat(key.toLowerCase())
    const kind: Model = boss
      ? 'boss'
      : elite
        ? 'elite'
        : armored || (index % 10 === 5 && pending.length > 4 && word.length > 1)
          ? 'armor'
          : index % 6 === 2
            ? 'cargo'
            : index % 7 === 4
              ? 'elite'
              : word.length === 1
                ? 'scout'
                : word.length >= 6
                  ? 'heavy'
                  : 'fighter'
    const home = boss
      ? W / 2
      : (armored?.x ?? space[duel ? index % space.length : Math.floor(Math.random() * space.length)])
    const y = armored?.y ?? (boss ? 106 : 24)
    const tag = armored ? -1 : index
    armored = null
    pending.shift()
    enemies.push({
      x: home,
      y,
      home,
      boss,
      word,
      key,
      kind,
      phase,
      tag,
      typed: 0,
      age: 0,
      wait: boss ? 1.55 : kind === 'heavy' ? 2.4 : 3.5,
    })
    next = kind === 'armor' || blind ? 10 : (rank === 0 ? 1.4 : 0.88) + 0.27 * (word.length - 1)
    if (boss && phase === 0) audio.cue('alert')
    if (listening) replay()
    publish()
  }
  function explode(p: Point, n = 26) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * tau,
        r = 20 + Math.random() * (n > 60 ? 350 : 165)
      sparks.push({
        x: p.x,
        y: p.y,
        vx: r * Math.cos(a),
        vy: r * Math.sin(a),
        life: 0.12 + Math.random() * (n > 60 ? 0.81 : 0.34),
        ink: ['#ff572f', '#ffbd39', '#fff7c5', '#ff941f'][i % 4],
      })
    }
  }
  function grant(i: number) {
    if (i === 0) power = Math.min(3, power + 1)
    if (i === 1) laser = 9
    if (i === 2) missiles = 12
    if (i === 3) shield = 3
    if (i === 4) bombs++
    if (i === 5) {
      if (hp < 5) hp++
      else shield++
    }
    if (i === 6) slow = 8
    if (i === 7) escort = 14
    audio.cue('pickup')
    notice(items[i])
    publish()
  }
  function hit(e: Enemy) {
    if (!enemies.includes(e)) return
    enemies = enemies.filter((o) => o !== e)
    if (blind) stopSpeech()
    const last = e.boss && e.phase === 2
    explode(e, last ? 165 : e.boss ? 64 : 29)
    audio.cue(last ? 'blast' : 'boom')
    const bonus =
      !duel && (e.kind === 'elite' || (revenge && options.repeat(e.key.toLowerCase()))) && e.age < 7
    answer(e.key, true, bonus ? (e.word.length === 1 ? 1 : 2) : 0)
    kills++
    combo++
    peak = Math.max(combo, peak)
    score +=
      ((e.boss ? 500 : 0) + e.word.length * 100 + Math.min(combo - 1, 10) * 10) * (combo >= 10 ? 2 : 1)
    if (combo % 5 === 0 && hp < 5) hp++
    if (e.key.length > 1) notice(e.key + ' · ' + gloss(e.key.toLowerCase()))
    if (bonus) notice('精英速击 · 金币翻倍')
    if (combo === 10) notice('10 连击 · 双倍得分')
    if (combo === 20) grant(0)
    if (combo === 30) grant(7)
    if (combo % 50 === 0) {
      invincible = 10
      notice('无敌 10 秒')
    }
    if (!e.boss && (e.kind === 'cargo' || (!duel && Math.random() < 0.18))) {
      if (!bag.length) bag = shuffled(items.map((_, i) => i))
      supplies.push({
        x: e.x,
        y: e.y,
        age: 0,
        id: duel ? Math.floor(e.tag / 6) % items.length : bag.pop()!,
      })
    }
    if (e.kind === 'armor' && e.tag !== -1 && pending.length > 3) {
      const second = pending.findIndex((w, i) => i < pending.length - 3 && w.length > 1)
      if (second > 0) pending.unshift(...pending.splice(second, 1))
      armored = { x: e.home, y: Math.min(e.y, 150) }
      notice('装甲破裂 · 再拼一题')
    }
    if (blind || e.boss || armored || e.kind === 'armor') next = 0.48
    else if (!enemies.length) next = Math.min(next, 0.78)
    if (last) {
      blast = 0.7
      if (endless || (gauntlet && wave < 3)) {
        wave++
        pending = fresh()
        goal += pending.length
        for (const b of bullets) if (b.enemy) b.y = H + 10
        next = 1
        notice('第 ' + wave + ' 波 · 增援来袭')
      } else {
        status = 'won'
        finale = 1.4
        audio.ambience(false)
        play('win')
      }
    }
    publish()
  }
  function miss(e: Enemy) {
    missed.add(e.key)
    answer(e.key, false)
    combo = 0
  }
  function harm() {
    if (invincible > 0 || status !== 'playing') return
    invincible = 1.1
    if (shield) {
      shield--
      notice('护盾抵挡')
      publish()
      return
    }
    hp--
    combo = 0
    explode(player)
    audio.cue('boom')
    if (hp <= 0) {
      if (blind) stopSpeech()
      for (const e of active()) miss(e)
      status = 'lost'
      audio.ambience(false)
    }
    publish()
  }
  function bomb() {
    if (status !== 'playing' || bombs === 0) return
    bombs--
    blast = 0.68
    invincible = Math.max(invincible, 1.6)
    bullets = bullets.filter((b) => !b.enemy)
    for (const e of enemies) {
      e.wait += 1.6
      if (!e.boss) e.y = Math.max(20, e.y - 100)
    }
    audio.cue('blast')
    notice('清屏 · 弹幕解除')
    publish()
  }
  function straight(x: number, vx = 0, missile = false) {
    bullets.push({ x, y: player.y - 25, vx, vy: -720, missile })
  }
  function fire(key: string) {
    if (status !== 'playing') return
    if (key === ' ') {
      const count = [1, 2, 3, 5][power]
      for (let i = 0; i < count; i++) {
        const a = i - (count - 1) / 2
        straight(player.x + a * 10, a * 97)
      }
      if (laser > 0) {
        beam = 0.18
        audio.cue('laser')
      } else play('shot')
      return
    }
    const e = active().find((o) => o.word[o.typed] === key)
    if (!e) {
      const item = active()[0]
      if (item) {
        attempts++
        miss(item)
        play('miss')
        publish()
      }
      return
    }
    attempts++
    hits++
    e.typed++
    bullets.push({ x: player.x, y: player.y - 30, vx: 0, vy: -730, to: e })
    if (retro) play('shot')
    else audio.cue('pulse')
    publish()
  }
  function setStatus(s: Status) {
    if (listening && s === 'playing' && !options.volume()) return
    if (s === 'idle' || (s === 'playing' && status !== 'paused')) {
      if (duel) {
        if (s === 'playing' && (status === 'won' || status === 'lost') && !opponent) opponent = result()
        else {
          opponent = null
          shared = fresh()
        }
        pending = shared.slice()
      } else pending = fresh()
      attempts = hits = elapsed = 0
      goal = pending.length
      if (!goal) s = 'idle'
      hp = 5
      wave = bombs = 1
      score = kills = next = cooldown = invincible = 0
      combo = peak = shield = power = 0
      laser = slow = escort = missiles = 0
      autofire = blast = beam = drops = finale = 0
      missed = new Set()
      bullets = []
      enemies = []
      sparks = []
      notices = []
      supplies = []
      armored = null
      player.x = W / 2
      player.y = H - 67
    }
    status = s
    held.clear()
    audio.ambience(s === 'playing')
    if (s !== 'playing' && blind) stopSpeech()
    if (s !== 'paused') voiceError = ''
    if (s === 'playing') {
      last = performance.now()
      if (!enemies.length && pending.length) spawn()
      else if (listening) replay()
    }
    publish()
  }
  function retire() {
    if (!endless || status !== 'paused') return
    status = 'lost'
    voiceError = ''
    publish()
  }
  function pause() {
    if (status === 'playing') setStatus('paused')
  }
  function salvo(e: Enemy) {
    const a = Math.atan2(player.y - e.y, player.x - e.x)
    const count = e.boss ? [1, 3, 5 + (map % 3) * 2][e.phase] : e.kind === 'heavy' ? 3 : 1
    const speed = (rank < 2 ? 100 : 128) + Math.min(100, (wave - 1) * 13)
    for (let i = 0; i < count; i++) {
      const spread = i - (count - 1) / 2
      let angle = a + spread * (e.boss && e.phase === 2 ? 0.44 : 0.31)
      if (e.boss && e.phase === 2) {
        if (map === 3 || map === 8) angle = (tau * i) / count + e.age
        if (map === 1 || map === 6) angle = Math.PI / 2 + spread * 0.17
        if (map === 5 || map === 9) angle = a + Math.sin(e.age * 0.8) * 0.34 + spread * 0.32
      }
      bullets.push({
        enemy: true,
        x: e.x + (e.boss && map % 2 ? (i % 2 ? 48 : -48) : 0),
        y: e.y + 24,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
      })
    }
    e.wait = e.boss ? 2.85 - e.phase * 0.36 : 3.3
  }
  function tick(dt: number, realTime: number) {
    if (status === 'paused') return
    time += dt
    blast -= dt
    finale -= dt
    if (finale > 0 && Math.random() < 0.14)
      explode({ x: 100 + Math.random() * 760, y: 80 + Math.random() * 320 }, 42)
    sparks = sparks.filter((p) => {
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.life -= dt
      return p.life > 0
    })
    if (status !== 'playing') return
    elapsed += realTime
    notices = notices.filter((n) => (n.ttl -= dt) > 0)
    const changed = [slow, laser, missiles, escort].some((n) => n > 0 && n <= dt)
    cooldown -= dt
    next -= dt
    invincible -= dt
    laser -= dt
    beam -= dt
    escort -= dt
    slow -= dt
    missiles -= dt
    autofire -= dt
    if (changed) publish()
    supplies = supplies.filter((d) => {
      d.age += dt
      const f = Math.min(1, dt * (2 + d.age * 7))
      d.x += (player.x - d.x) * f
      d.y += (player.y - d.y) * f
      if (d.age < 0.85 && Math.hypot(d.x - player.x, d.y - player.y) > 19) return true
      drops++
      grant(d.id)
      return false
    })
    if (
      next <= 0 &&
      pending.length &&
      enemies.length < (blind || revenge ? 1 : rank === 0 ? 2 : 3) &&
      !enemies.some((e) => e.boss || e.kind === 'armor')
    )
      spawn()
    if (status !== 'playing') return
    player.x = Math.max(
      42,
      Math.min(
        W - 42,
        player.x + (Number(held.has('ArrowRight')) - Number(held.has('ArrowLeft'))) * dt * ship.speed,
      ),
    )
    player.y = Math.max(
      220,
      Math.min(
        H - 36,
        player.y +
          (Number(held.has('ArrowDown')) - Number(held.has('ArrowUp'))) * dt * ship.speed * 0.92,
      ),
    )
    if (held.has(' ') && cooldown <= 0) {
      fire(' ')
      cooldown = ship.delay
    }
    if (autofire <= 0) {
      if (escort > 0) for (const dx of [-64, 64]) straight(player.x + dx)
      if (missiles > 0 && bullets.some((b) => b.enemy)) straight(player.x, 0, true)
      autofire = 0.27
    }
    const locked = active().find((e) => e.typed)
    const step = dt * (slow > 0 ? 0.42 : 1) * Math.min(2.45, 1 + (wave - 1) * 0.13)
    for (const e of enemies) {
      e.age += dt
      const pace = blind ? (e.age < 1.35 ? 0 : reverse ? 0.46 : 0.68) : locked && e !== locked ? 0.27 : 1
      const speed = (rank === 0 ? 58 : 75 + rank * 3) / (1 + (e.word.length - 1) * 0.16)
      if (e.typed < e.word.length)
        e.y += step * (e.boss ? (146 - e.y) * 1.8 : speed * pace * (e.kind === 'elite' ? 1.15 : 1))
      const movement = e.boss ? 236 : e.kind === 'fighter' ? 43 : 25
      e.x =
        e.home +
        Math.sin(e.age * (e.boss ? 0.7 + map * 0.045 + e.phase * 0.17 : 1.45) + e.tag) * movement
      if (e.boss && map % 3 === 1) e.y += Math.sin(e.age * 2) * dt * 45
      if (e.boss && map % 3 === 2) e.x += Math.sin(e.age * 3) * 40
      e.wait -= step * pace
      if (e.wait <= 0 && e.y < player.y - 90 && (e.boss || (rank > 1 && e.kind !== 'cargo'))) salvo(e)
      if (
        !e.boss &&
        e.typed < e.word.length &&
        (e.y > H - 16 || Math.hypot(e.x - player.x, e.y - player.y) < 42)
      ) {
        enemies = enemies.filter((o) => o !== e)
        miss(e)
        pending.unshift(e.key)
        next = 0.4
        if (blind) stopSpeech()
        harm()
        publish()
        if (status !== 'playing') return
      }
    }
    const removed = new Set<Shot>()
    for (const b of bullets) {
      if (b.enemy && beam > 0 && Math.abs(b.x - player.x) < 22 && b.y < player.y) {
        removed.add(b)
        explode(b, 5)
      }
      if (b.enemy || b.to) continue
      const incoming = bullets.find(
        (p) => p.enemy && !removed.has(p) && Math.abs(p.x - b.x) < 23 && Math.abs(p.y - b.y) < 26,
      )
      if (incoming) {
        removed.add(b)
        removed.add(incoming)
        explode(incoming, 6)
      } else if (b.missile) {
        const target = bullets.find((p) => p.enemy && !removed.has(p))
        if (target) {
          const a = Math.atan2(target.y - b.y, target.x - b.x)
          b.vx = 740 * Math.cos(a)
          b.vy = 740 * Math.sin(a)
        }
      }
    }
    bullets = bullets.filter((b) => {
      if (removed.has(b) || status !== 'playing') return false
      if (b.to) {
        if (!enemies.includes(b.to)) return false
        const dx = b.to.x - b.x,
          dy = b.to.y - b.y,
          d = Math.hypot(dx, dy)
        if (d < Math.max(dt * 1350, 26)) {
          if (b.to.typed === b.to.word.length) hit(b.to)
          else explode(b.to, 6)
          return false
        }
        b.vx = (dx / d) * 1300
        b.vy = (dy / d) * 1300
      } else if (b.enemy) {
        if (Math.hypot(player.x - b.x, player.y - b.y) < 25) {
          harm()
          return false
        }
      } else if (!b.missile) {
        const e = enemies.find(
          (o) => Math.abs(o.x - b.x) < (o.boss ? 70 : 32) && Math.abs(o.y - b.y) < 27,
        )
        if (e) {
          if (!e.boss) e.y = Math.max(24, e.y - 5)
          explode(b, 3)
          return false
        }
      }
      b.x += b.vx * (b.enemy ? step : dt)
      b.y += b.vy * (b.enemy ? step : dt)
      return b.to || (b.y > 0 && b.y < H && b.x > 0 && b.x < W)
    })
  }
  function pixelPlane(x: number, y: number, kind: number) {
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
    if (kind === 2) {
      for (const offset of [-1, 1]) {
        rect(offset * 65 - 22, -12, 44, 27, '#252039')
        rect(offset * 65 - 19, -10, 38, 17, '#a74249')
        rect(offset * 65 - 4, -10, 7, 17, '#ffbb44')
        rect(offset * 51 - 11, -25, 22, 54, '#202b39')
        rect(offset * 51 - 7, -21, 14, 40, '#be4f38')
        rect(offset * 51 - 6, 16, 12, 24 + Math.sin(time * 27) * 6, '#ffac49')
        rect(offset * 51 - 23, -28, 46, 5, '#fff2bda3')
      }
    }
    g.drawImage(img, Math.floor(-w / 2), Math.floor(-h / 2), w, h)
    const rotor = w * (0.18 + 0.14 * Math.sin(time * 58))
    rect(-rotor, -h / 2, rotor * 2, 3, '#fbfaf2bd')
    rect(-3, -h / 2 - 2, 6, 6, '#ffcf55')
    g.restore()
  }
  function craft(p: Point, kind: Model, phase = 0, size = 1) {
    const hero = kind === 'player',
      boss = kind === 'boss'
    if (retro) {
      g.save()
      g.translate(p.x, p.y)
      g.scale(size, size)
      pixelPlane(0, 0, hero ? 0 : boss ? 2 : 1)
      g.restore()
      return
    }
    const key = kind + phase
    if (!art.has(key)) art.set(key, airframe(kind, map, options.ship, phase))
    const img = art.get(key)!
    const w = (boss ? 226 : hero ? 114 : kind === 'scout' ? 75 : kind === 'heavy' ? 103 : 91) * size,
      h = w * 0.652
    g.save()
    g.translate(p.x, p.y)
    if (!hero) g.rotate(Math.PI)
    g.rotate(
      hero
        ? (Number(held.has('ArrowRight')) - Number(held.has('ArrowLeft'))) * 0.13
        : Math.sin(tau * 0.15 * time + p.x / 210) * 0.085,
    )
    g.fillStyle = '#0d213762'
    g.beginPath()
    g.ellipse(5, 12, w * 0.42, h * 0.19, 0, 0, tau)
    g.fill()
    for (const x of boss ? [-33, 33] : [0]) {
      glow(g, x, h * 0.45, h * 0.4, hero ? '#70edffbb' : '#ffac53af')
      g.fillStyle = hero ? '#acffff' : '#ffce74'
      g.beginPath()
      g.moveTo(x - 4 * size, h * 0.35)
      g.lineTo(x, h * (0.63 + 0.1 * Math.sin(time * 54)))
      g.lineTo(x + 4 * size, h * 0.35)
      g.fill()
    }
    g.drawImage(img, -w / 2, -h / 2, w, h)
    if (hero) {
      g.fillStyle = '#ffffffab'
      g.beginPath()
      g.ellipse(0, -h * 0.38, w * 0.24, 2 + Math.sin(time * 54), 0, 0, tau)
      g.fill()
    }
    g.restore()
  }
  function label(text: string, x: number, y: number, color = '#fff4cb', font = 18) {
    g.font = 'bold ' + font + 'px sans-serif'
    g.textAlign = 'center'
    const w = Math.min(W - 28, g.measureText(text).width + 26)
    x = Math.min(W - 6 - w / 2, Math.max(x, w / 2 + 6))
    g.fillStyle = '#0b1f32e8'
    g.beginPath()
    g.roundRect(x - w / 2, y - 23, w, 32, 9)
    g.fill()
    g.fillStyle = color
    g.fillText(text, x, y, w - 12)
  }
  function enemy(e: Enemy, waiting: boolean) {
    const { boss, word, typed } = e
    craft(e, e.kind, boss ? e.phase : 0)
    if (boss) {
      label(maps[map].boss + '   /   ' + ['防空炮', '动力舱', '核心'][e.phase], W / 2, 32, '#fff1d3', 19)
      for (let i = 0; i < 3; i++) {
        g.fillStyle = i < 3 - e.phase ? '#ff6444' : '#223141'
        g.fillRect(W / 2 - 145 + i * 98, 45, 94, 6)
      }
    }
    if (typed === word.length) return
    const gap = Math.min(21, 310 / word.length),
      w = word.length * gap + 22
    const x = Math.max(w / 2 + 4, Math.min(W - w / 2 - 4, e.x)),
      top = e.y > H - (reverse ? 118 : 83) ? e.y - 77 : e.y + (boss ? 74 : 30)
    const accent =
      e.kind === 'cargo' ? '#59ffcf' : e.kind === 'elite' ? '#ffcb38' : typed ? '#ffb544' : '#172738'
    g.fillStyle = accent
    g.beginPath()
    g.roundRect(x - w / 2 - 3, top - 3, w + 6, 42, retro ? 0 : 9)
    g.fill()
    g.fillStyle = '#fff5db'
    g.beginPath()
    g.roundRect(x - w / 2, top, w, 36, retro ? 0 : 6)
    g.fill()
    g.font = 'bold 27px monospace'
    g.textAlign = 'center'
    Array.from(word).forEach((c, i) => {
      g.fillStyle = i < typed ? '#aeaaa1' : i === typed && !waiting ? '#d43517' : '#19293a'
      g.fillText(blind && i >= typed ? '_' : c, x + (i - (word.length - 1) / 2) * gap, top + 26)
    })
    if (reverse) label(gloss(e.key.toLowerCase()), x, top + 67, '#fff', 22)
    else if (!boss && ['elite', 'armor', 'cargo'].includes(e.kind))
      label(
        e.kind === 'cargo'
          ? '补给'
          : e.kind === 'armor'
            ? e.tag < 0
              ? '破甲'
              : '装甲'
            : e.age < 7 && !duel
              ? '双倍'
              : '精英',
        x,
        top + 65,
        '#fff5ca',
        17,
      )
  }
  function draw() {
    background(g, time)
    if (status === 'playing') {
      g.fillStyle = '#06122723'
      g.fillRect(0, 0, W, H)
    }
    const lock = active().find((e) => e.typed)
    for (const e of enemies) {
      g.save()
      if (lock && e !== lock) g.globalAlpha = 0.54
      enemy(e, !!lock && e !== lock)
      g.restore()
    }
    if (beam > 0) {
      g.fillStyle = '#22edff88'
      g.fillRect(player.x - 11, 0, 22, player.y)
      g.fillStyle = '#f8ffff'
      g.fillRect(player.x - 4, 0, 8, player.y)
    }
    for (const b of bullets) {
      g.save()
      g.translate(b.x, b.y)
      g.rotate(Math.atan2(b.vy, b.vx))
      const color = b.enemy ? '#ff3621' : b.missile ? '#64ffcb' : '#ffb32a'
      glow(g, 0, 0, 23, color + 'dd')
      g.fillStyle = color
      g.beginPath()
      g.roundRect(-14, -6, 24, 12, 6)
      g.fill()
      g.fillStyle = '#fffcca'
      g.fillRect(-6, -2, 14, 4)
      g.restore()
    }
    if (status !== 'lost') {
      if (!retro && status === 'playing' && combo >= 10) {
        for (const dx of [-32, 32]) {
          const flame = g.createLinearGradient(0, player.y, 0, player.y + 86)
          flame.addColorStop(0, '#fffc96')
          flame.addColorStop(1, '#ff7c3300')
          g.fillStyle = flame
          g.fillRect(player.x + dx - 2, player.y, 4, 85)
        }
      }
      if (escort > 0)
        for (const side of [-1, 1])
          craft({ x: player.x + side * 64, y: player.y + 16 }, 'player', 0, 0.53)
      if (shield || invincible > 0) {
        g.strokeStyle = shield ? '#64ffff' : '#ffe680'
        g.lineWidth = 3
        g.beginPath()
        g.arc(player.x, player.y, 54 + Math.sin(time * 8) * 3, 0, tau)
        g.stroke()
        g.fillStyle = '#75eeff36'
        g.fill()
      }
      craft(player, 'player', 0, status === 'idle' ? 1.38 : 1)
    }
    for (const p of sparks) {
      g.fillStyle = p.ink
      g.beginPath()
      g.arc(p.x, p.y, p.life * 11, 0, tau)
      g.fill()
    }
    if (blast > 0) {
      g.strokeStyle = '#ffdfa699'
      g.lineWidth = 6
      g.beginPath()
      g.arc(W / 2, status === 'won' ? 146 : player.y, (1 - blast / 0.71) * 820, 0, tau)
      g.stroke()
    }
    for (const d of supplies) {
      glow(g, d.x, d.y, 55, '#00ffcc')
      label(items[d.id], d.x, d.y, '#aaffee')
    }
    if (status === 'playing') notices.forEach((n, i) => label(n.text, W / 2, H - 15 - i * 36))
  }

  function volume() {
    audio.ambience(status === 'playing')
  }
  function keyDown(e: KeyboardEvent) {
    if (
      e.isComposing ||
      (e.target instanceof HTMLSelectElement && status !== 'playing') ||
      document.querySelector('dialog[open]') ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey
    )
      return
    if (e.key === 'Enter' && document.activeElement?.matches('button:focus-visible')) return
    if (status === 'playing' && e.key === 'Shift' && !e.repeat) bomb()
    if (e.key === 'Escape' || e.key === 'Enter') {
      if (e.repeat) return
      e.preventDefault()
      if (status === 'playing') pause()
      else if (status === 'paused' || e.key === 'Enter') setStatus('playing')
      return
    }
    if (status !== 'playing') return
    if ((listening || reverse) && e.key === 'Tab') {
      e.preventDefault()
      if (!e.repeat) replay()
      return
    }
    if (e.key.startsWith('Arrow') || e.key === ' ') {
      e.preventDefault()
      held.add(e.key)
      if (e.key === ' ' && cooldown <= 0) {
        fire(' ')
        cooldown = ship.delay
      }
    } else if (!e.repeat && /^[a-z]$/i.test(e.key)) fire(e.key.toUpperCase())
  }
  function keyUp(e: KeyboardEvent) {
    held.delete(e.key)
  }
  let frame = 0,
    last = performance.now()
  function loop(now: number) {
    const delta = Math.max(0, (now - last) / 1000)
    tick(Math.min(delta, 0.04), delta)
    last = now
    if (status !== 'paused' || dirty) draw()
    dirty = false
    frame = requestAnimationFrame(loop)
  }
  frame = requestAnimationFrame(loop)
  publish()
  window.addEventListener('keydown', keyDown)
  window.addEventListener('keyup', keyUp)
  window.addEventListener('blur', pause)
  return {
    setStatus,
    equip,
    replay,
    retire,
    pause,
    fire,
    bomb,
    volume,
    move: (x: number) => {
      if (status === 'playing') player.x = Math.max(42, Math.min(W - 42, x))
    },
    stop() {
      if (blind) stopSpeech()
      audio.stop()
      cancelAnimationFrame(frame)
      window.removeEventListener('keydown', keyDown)
      window.removeEventListener('keyup', keyUp)
      window.removeEventListener('blur', pause)
    },
  }
}
