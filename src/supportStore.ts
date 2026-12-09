import { useSyncExternalStore } from 'react'

export type SupportMsg = { id: string; from: 'user' | 'admin'; text: string; at: number }

export type SupportThread = {
  id: string
  name: string
  email?: string
  createdAt: number
  updatedAt: number
  adminReadAt: number
  userReadAt: number
  msgs: SupportMsg[]
}

const KEY = 'tmn_support_v1'
const CLIENT_KEY = 'tmn_support_client'

let cache: SupportThread[] | null = null
const listeners = new Set<() => void>()

function read(): SupportThread[] {
  if (cache) return cache
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as SupportThread[]
      if (Array.isArray(parsed)) {
        cache = parsed
        return cache
      }
    }
  } catch {
    /* abaikan data rusak */
  }
  cache = []
  return cache
}

function emit() {
  listeners.forEach((l) => l())
}

function write(next: SupportThread[]) {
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

const unreadFrom = (t: SupportThread, from: 'user' | 'admin', readAt: number) =>
  t.msgs.filter((m) => m.from === from && m.at > (readAt || 0)).length

export const supportStore = {
  get: read,
  subscribe(fn: () => void) {
    listeners.add(fn)
    return () => {
      listeners.delete(fn)
    }
  },
  clientId(): string {
    let id = localStorage.getItem(CLIENT_KEY)
    if (!id) {
      id = crypto.randomUUID()
      localStorage.setItem(CLIENT_KEY, id)
    }
    return id
  },
  sendUser(text: string, who: { name: string; email?: string }) {
    const body = text.trim()
    if (!body) return
    const cid = this.clientId()
    const list = read()
    const now = Date.now()
    const msg: SupportMsg = { id: crypto.randomUUID(), from: 'user', text: body, at: now }
    const existing = list.find((t) => t.id === cid)
    if (!existing) {
      const thread: SupportThread = {
        id: cid,
        name: who.name || 'Pengunjung',
        email: who.email,
        createdAt: now,
        updatedAt: now,
        adminReadAt: 0,
        userReadAt: now,
        msgs: [msg],
      }
      write([thread, ...list])
      return
    }
    write(
      list.map((t) =>
        t.id === cid
          ? {
              ...t,
              name: who.name || t.name,
              email: who.email || t.email,
              updatedAt: now,
              userReadAt: now,
              msgs: [...t.msgs, msg],
            }
          : t,
      ),
    )
  },
  sendAdmin(threadId: string, text: string) {
    const body = text.trim()
    if (!body) return
    const now = Date.now()
    const msg: SupportMsg = { id: crypto.randomUUID(), from: 'admin', text: body, at: now }
    write(
      read().map((t) =>
        t.id === threadId
          ? { ...t, updatedAt: now, adminReadAt: now, msgs: [...t.msgs, msg] }
          : t,
      ),
    )
  },
  markAdminRead(threadId: string) {
    const list = read()
    const t = list.find((x) => x.id === threadId)
    if (!t || !unreadFrom(t, 'user', t.adminReadAt)) return
    write(list.map((x) => (x.id === threadId ? { ...x, adminReadAt: Date.now() } : x)))
  },
  markUserRead(threadId: string) {
    const list = read()
    const t = list.find((x) => x.id === threadId)
    if (!t || !unreadFrom(t, 'admin', t.userReadAt)) return
    write(list.map((x) => (x.id === threadId ? { ...x, userReadAt: Date.now() } : x)))
  },
  unreadForAdmin: (t: SupportThread) => unreadFrom(t, 'user', t.adminReadAt),
  unreadForUser: (t: SupportThread) => unreadFrom(t, 'admin', t.userReadAt),
}

export function useSupportThreads() {
  return useSyncExternalStore(supportStore.subscribe, supportStore.get, supportStore.get)
}
