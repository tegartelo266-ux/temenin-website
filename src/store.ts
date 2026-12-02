import { createContext, useContext } from 'react'

export type User = { id: string; name: string; email: string; password: string }
export type ChatMsg = { from: 'me' | 'talent'; text: string; at: number }
export type Order = {
  id: string; userId: string; talentId: string; pkg: string; dur: number; time: string; note: string
  total: number; status: 'pending' | 'paid'; createdAt: number; paidAt?: number; msgs: ChatMsg[]
}

const read = <T,>(k: string, d: T): T => { try { return JSON.parse(localStorage.getItem(k) || '') as T } catch { return d } }
const write = (k: string, v: unknown) => localStorage.setItem(k, JSON.stringify(v))

export const users = {
  all: () => read<User[]>('tmn_users', []),
  register(name: string, email: string, password: string): User | string {
    const list = users.all()
    if (list.some((u) => u.email === email.toLowerCase())) return 'Email sudah terdaftar, silakan masuk.'
    const u = { id: crypto.randomUUID(), name, email: email.toLowerCase(), password }
    write('tmn_users', [...list, u]); return u
  },
  login: (email: string, password: string) => users.all().find((u) => u.email === email.toLowerCase() && u.password === password) || null,
  /** Masuk/daftar memakai akun Google yang emailnya sudah diverifikasi. */
  google(email: string, name: string): User {
    const mail = email.toLowerCase()
    const list = users.all()
    const found = list.find((u) => u.email === mail)
    if (found) return found
    const u = { id: crypto.randomUUID(), name, email: mail, password: crypto.randomUUID() }
    write('tmn_users', [...list, u])
    return u
  },
}
export const session = {
  get: () => { const id = read<string | null>('tmn_session', null); return users.all().find((u) => u.id === id) || null },
  set: (u: User | null) => write('tmn_session', u?.id ?? null),
}
export const orders = {
  all: () => read<Order[]>('tmn_orders', []),
  mine: (uid: string) => orders.all().filter((o) => o.userId === uid).sort((a, b) => b.createdAt - a.createdAt),
  get: (id: string) => orders.all().find((o) => o.id === id),
  save(o: Order) { const l = orders.all().filter((x) => x.id !== o.id); write('tmn_orders', [...l, o]) },
}

export const AuthCtx = createContext<{ user: User | null; setUser: (u: User | null) => void }>(null as never)
export const useAuth = () => useContext(AuthCtx)
