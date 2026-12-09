import { useSyncExternalStore } from 'react'
import { TALENTS, type Talent } from './data'

const KEY = 'tmn_talents_v1'

let cache: Talent[] | null = null
const listeners = new Set<() => void>()

const clone = (list: Talent[]) => list.map((t) => ({ ...t, likes: [...t.likes], packages: [...t.packages] }))

function read(): Talent[] {
  if (cache) return cache
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Talent[]
      if (Array.isArray(parsed)) {
        cache = parsed
        return cache
      }
    }
  } catch {
    /* data rusak: pakai seed */
  }
  cache = clone(TALENTS)
  return cache
}

function emit() {
  listeners.forEach((l) => l())
}

function write(next: Talent[]) {
  localStorage.setItem(KEY, JSON.stringify(next))
  cache = next
  emit()
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) {
      cache = null
      emit()
    }
  })
}

const slug = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'talent'

export const talentStore = {
  get: read,
  subscribe(fn: () => void) {
    listeners.add(fn)
    return () => {
      listeners.delete(fn)
    }
  },
  add(input: Omit<Talent, 'id'>) {
    const list = read()
    const base = slug(input.name)
    let id = base
    let i = 2
    while (list.some((t) => t.id === id)) id = `${base}-${i++}`
    const talent: Talent = { ...input, id }
    write([talent, ...list])
    return talent
  },
  update(id: string, patch: Partial<Talent>) {
    write(read().map((t) => (t.id === id ? { ...t, ...patch, id } : t)))
  },
  remove(id: string) {
    write(read().filter((t) => t.id !== id))
  },
  reset() {
    write(clone(TALENTS))
  },
}

export function useTalents() {
  return useSyncExternalStore(talentStore.subscribe, talentStore.get, talentStore.get)
}
