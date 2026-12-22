import { allWords, books, type Word } from './words'
export const size = 20
export type KeyboardLayout = 'mac' | 'win'
const detectedLayout: KeyboardLayout = /Mac|iPhone|iPad|iPod/.test(navigator.platform) ? 'mac' : 'win'
export const defaults = {
  sound: true,
  auto: true,
  click: true,
  hints: true,
  rate: 0.9,
  layout: detectedLayout,
}
export type Options = typeof defaults
export function read<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem('typepilot.' + key) ?? 'null') ?? fallback
  } catch {
    return fallback
  }
}
export function save(key: string, value: unknown) {
  try {
    localStorage.setItem('typepilot.' + key, JSON.stringify(value))
  } catch {
    return false
  }
  return true
}
export const byName = new Map(allWords.map((w) => [w.en, w]))
export const getWords = (names: string[]) =>
  names.map((n) => byName.get(n)).filter((w): w is Word => !!w)
export const names = [...books.map((b) => b.name), '我的收藏', '错词本']
export const example =
  'The sky was clear when we left the city.\nFrom the window, I could see a river winding through the green hills.\nThe plane climbed higher, and the roads became thin silver lines.\nFor a moment, the whole world seemed perfectly still.'
export function splitText(text: string) {
  const clean = text
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[—–]/g, '-')
    .replace(/…/g, '...')
    .replace(/[^\x20-\x7E\n]/g, ' ')
    .trim()
  const result: string[] = []
  for (const line of clean.split(/\n+/)) {
    for (const part of line.replace(/ +/g, ' ').split(/(?<=[.!?]) +/)) {
      let s = part.trim()
      while (s.length > 78) {
        let end = s.lastIndexOf(' ', 78)
        if (end < 24) end = 78
        result.push(s.slice(0, end))
        s = s.slice(end).trim()
      }
      if (s) result.push(s)
    }
  }
  return result
}
export function time(sec: number) {
  return [Math.floor(sec / 60), sec % 60].map((n) => String(n).padStart(2, '0')).join(':')
}
