import { createContext, useContext } from 'react'

const guestPrefix = 'typepilot.'
const sessionKey = 'typepilot.currentUser'
const profileKey = (name: string) => 'typepilot.account.' + name.normalize('NFKC').toLowerCase()
const prefix = (id: string) => (id ? 'typepilot.user.' + id + '.' : guestPrefix)
export type User = { name: string; id: string }
type Account = User & { verifier: string }

// Bind each mounted practice session to its own keys, including delayed callbacks.
export function makeStore(id: string, onError: () => void) {
  const base = prefix(id)
  return {
    read<T>(key: string, fallback: T): T {
      try {
        return JSON.parse(localStorage.getItem(base + key) ?? 'null') ?? fallback
      } catch {
        return fallback
      }
    },
    save(key: string, value: unknown) {
      try {
        localStorage.setItem(base + key, JSON.stringify(value))
        return true
      } catch {
        onError()
        return false
      }
    },
  }
}
export const Store = createContext<ReturnType<typeof makeStore> | null>(null)
export const useStore = () => useContext(Store)!

function account(name: string): Account | null {
  return JSON.parse(localStorage.getItem(profileKey(name)) ?? 'null')
}

export function currentUser(): User | null {
  try {
    const user: User | null = JSON.parse(sessionStorage.getItem(sessionKey) ?? 'null')
    return user && user.id && account(user.name)?.id === user.id ? user : null
  } catch {
    return null
  }
}

export function remember(user: User | null) {
  if (user) sessionStorage.setItem(sessionKey, JSON.stringify(user))
  else sessionStorage.removeItem(sessionKey)
}

async function pinVerifier(pin: string, id: string) {
  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', encoder.encode(pin), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: encoder.encode(id), iterations: 600000 },
    key,
    256,
  )
  return btoa(String.fromCharCode(...new Uint8Array(bits)))
}

const guestKeys = [
  'alphabet',
  'opts',
  'book',
  'progress',
  'text',
  'stars',
  'errors',
  'mode',
  'wordSession',
  'textSession',
  'level',
  'wins',
  'flightBest',
  'flightPrefs',
  'flightStats',
  'training',
  'listening',
  'listeningWins',
  'listeningBest',
  'moleLevel',
  'moleRecords',
]

export async function signIn(
  name: string,
  pin: string,
  create: boolean,
  copy: boolean,
  active: () => boolean,
) {
  if (!crypto.subtle) throw new Error('请通过 HTTPS、localhost 或本地单文件版登录。')
  const existing = account(name)
  if (!create) {
    if (!existing || (await pinVerifier(pin, existing.id)) !== existing.verifier)
      throw new Error('用户名或 PIN 不正确，请重试。')
    return { id: existing.id, name: existing.name }
  }
  const duplicate = '这个用户名已注册，请直接登录或换一个名字。'
  if (existing) throw new Error(duplicate)
  const id = crypto.randomUUID()
  const verifier = await pinVerifier(pin, id)
  if (!active()) return null
  if (account(name)) throw new Error(duplicate)
  const copied: string[] = []
  try {
    if (copy) {
      for (const key of guestKeys) {
        const value = localStorage.getItem(guestPrefix + key)
        if (value === null) continue
        localStorage.setItem(prefix(id) + key, value)
        copied.push(prefix(id) + key)
      }
    }
    localStorage.setItem(profileKey(name), JSON.stringify({ name, id, verifier }))
  } catch (error) {
    for (const key of copied) localStorage.removeItem(key)
    throw error
  }
  return { id, name }
}
