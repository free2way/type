import { createContext, useContext, useSyncExternalStore } from 'react'
import { lessons, meanings } from './course'
import { books, allWords } from './words'
import type { makeStore } from './storage'

type Local = ReturnType<typeof makeStore>
export const interval = [1, 3, 7, 14, 30]
export const aircraft = [
  {
    name: '赤翼',
    price: 0,
    speed: 360,
    delay: 0.16,
    desc: '均衡型 · 标准航速与火力',
    body: '#f54f2a',
    trim: '#ffbb45',
  },
  {
    name: '蓝隼',
    price: 30,
    speed: 485,
    delay: 0.16,
    desc: '敏捷型 · 移动速度提升 35%',
    body: '#208add',
    trim: '#89f1ff',
  },
  {
    name: '金蜂',
    price: 65,
    speed: 360,
    delay: 0.1,
    desc: '速射型 · 连射速度提升 60%',
    body: '#ffb522',
    trim: '#43324c',
  },
  {
    name: '夜枭',
    price: 120,
    speed: 485,
    delay: 0.1,
    desc: '全能型 · 同时提升航速与射速',
    body: '#7653ce',
    trim: '#50f1d4',
  },
]
export function localDay(date = new Date()) {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000)
}
export function formatDay(n: number) {
  const d = new Date(n * 86400000)
  return d.getUTCMonth() + 1 + ' 月 ' + d.getUTCDate() + ' 日'
}
type Card = { due: number; stage: number }
type Plan = { day: number; words: string[]; index: number }
export const colors = ['', '#1cb5ad', '#ea458b', '#dba442']
export function longest(days: number[]) {
  const history = new Set(days)
  let best = 0
  for (const day of history)
    if (!history.has(day - 1)) {
      let n = 1
      while (history.has(day + n)) n++
      best = Math.max(n, best)
    }
  return best
}
type Data = {
  paint?: number
  career: { maps: number[]; peak: number; survival: number; perfect: boolean; ace: boolean }
  cards: Record<string, Card>
  misses?: Record<string, number>
  coins: number
  owned: number[]
  ship: number
  days: number[]
  plan: Plan | null
}
const dictionary = new Map(allWords.map((w) => [w.en.toLowerCase(), w]))
export function gloss(key: string) {
  if (key.length === 1) return '字母 ' + key.toUpperCase()
  const item = dictionary.get(key)
  return meanings.get(key.toUpperCase()) || (item ? item.pos + ' ' + item.cn : '')
}
export function due(data: Data, today: number) {
  return Object.keys(data.cards)
    .filter((k) => data.cards[k].due <= today)
    .sort((a, b) => data.cards[a].due - data.cards[b].due)
}
export function streak(days: number[], day: number) {
  const dates = new Set(days)
  let cursor = dates.has(day) ? day : day - 1
  let n = 0
  while (dates.has(cursor--)) n++
  return n
}
export const bonus = 20
export type OnAnswer = (word: string, correct: boolean, extra?: number) => void

export function createTraining(store: Local) {
  function load() {
    const previous = store.read<Data | null>('training', null)
    if (previous?.career) return previous
    const career = {
      maps: [
        ...new Set([...store.read<number[]>('wins', []), ...store.read<number[]>('listeningWins', [])]),
      ],
      peak: 0,
      survival: 0,
      perfect: false,
      ace: false,
    }
    if (previous) return { ...previous, career }
    const cards: Record<string, Card> = {}
    for (const name of store.read<string[]>('errors', [])) {
      if (dictionary.has(name.toLowerCase())) cards[name.toLowerCase()] = { due: localDay(), stage: 0 }
    }
    return { career, cards, coins: 0, days: [], owned: [0], ship: 0, plan: null } as Data
  }
  let data = load()
  const listeners = new Set<() => void>()
  function update(change: (state: Data) => void) {
    const copy = load()
    change(copy)
    if (!store.save('training', copy)) return
    data = copy
    listeners.forEach((fn) => fn())
  }
  function mark(s: Data, key: string, correct: boolean, today: number) {
    const prev = s.cards[key]
    if (!correct) {
      s.misses ??= {}
      s.misses[key] = (s.misses[key] ?? 0) + 1
      s.cards[key] = { due: today + interval[0], stage: 0 }
      return
    }
    if (!s.days.includes(today)) s.days.push(today)
    if (prev && prev.due <= today) {
      const stage = prev.stage + 1
      if (stage >= interval.length) {
        delete s.cards[key]
        if (s.misses) delete s.misses[key]
      } else s.cards[key] = { due: today + interval[stage], stage }
    }
  }
  function plan(today: number) {
    if (data.plan?.day === today) return data.plan
    const queue = due(data, today).slice(0, 10)
    const book = books[store.read('book', 0)] ?? books[0]
    const level = Math.min(5, Math.max(2, store.read('level', 0), store.read('moleLevel', 0)))
    const pool = lessons[level].pool
    const add = (key: string) => {
      const lower = key.toLowerCase()
      if (queue.length < 10 && !queue.includes(lower) && !Object.hasOwn(data.cards, lower))
        queue.push(lower)
    }
    const stars = store.read<string[]>('stars', [])
    for (let i = 0; i < Math.min(2, stars.length); i++) add(stars[(today + i) % stars.length])
    for (let i = 0; i < 3; i++) add(pool[(today * 3 + i) % pool.length])
    const start = today * 7 + (store.read<number[]>('progress', [])[books.indexOf(book)] ?? 0)
    for (const source of [book, books[0]]) {
      for (let i = 0; i < source.words.length && queue.length < 10; i++)
        add(source.words[(start + i) % source.words.length].en)
    }
    if (queue.length < 10)
      for (const item of allWords) {
        if (!queue.includes(item.en.toLowerCase())) queue.push(item.en.toLowerCase())
        if (queue.length === 10) break
      }
    return { day: today, words: queue, index: 0 }
  }
  return {
    subscribe(fn: () => void) {
      listeners.add(fn)
      return () => {
        listeners.delete(fn)
      }
    },
    snapshot: () => data,
    refresh() {
      data = load()
      listeners.forEach((fn) => fn())
    },
    plan,
    start(today: number) {
      const generated = plan(today)
      update((s) => {
        if (s.plan?.day !== today) s.plan = generated
      })
    },
    completeDaily(day: number, index: number, key: string) {
      if (day !== localDay()) return
      update((s) => {
        const p = s.plan
        if (!p || p.day !== day || p.index !== index || p.words[index] !== key) return
        mark(s, key, true, day)
        if (++p.index === p.words.length) s.coins += bonus
      })
    },
    mistake(key: string) {
      update((s) => mark(s, key.toLowerCase(), false, localDay()))
    },
    study(word: string, correct: boolean, extra = 0) {
      const key = word.toLowerCase()
      update((s) => {
        mark(s, key, correct, localDay())
        if (correct) s.coins += (key.length === 1 ? 1 : 2) + extra
      })
    },
    activity() {
      const day = localDay()
      if (!data.days.includes(day))
        update((s) => {
          if (!s.days.includes(day)) s.days.push(day)
        })
    },
    finish(map: number, won: boolean, peak: number, mode: number, wave: number, perfect: boolean) {
      update((s) => {
        const c = s.career
        if (won && mode === 0 && !c.maps.includes(map)) c.maps.push(map)
        c.peak = Math.max(peak, c.peak)
        if (mode === 1) c.survival = Math.max(c.survival, wave)
        if (won && perfect) c.perfect = true
        if (won && mode === 4) c.ace = true
      })
    },
    paint(id: number) {
      update((s) => {
        s.paint = id
      })
    },
    equip(index: number) {
      update((s) => {
        if (!s.owned.includes(index)) {
          const price = aircraft[index].price
          if (s.coins < price) return
          s.coins -= price
          s.owned.push(index)
        }
        s.ship = index
      })
    },
  }
}
export const Training = createContext<ReturnType<typeof createTraining> | null>(null)
export function useTraining() {
  return useContext(Training)!
}
export function useLog() {
  const api = useTraining()
  return useSyncExternalStore(api.subscribe, api.snapshot)
}
