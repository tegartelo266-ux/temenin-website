import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import { useAuth, type User } from './auth'

export type SupportMsg = { id: string; from: 'user' | 'admin'; text: string; at: number }

export type SupportThread = {
  id: string
  userId: string
  name: string
  email?: string
  createdAt: number
  updatedAt: number
  adminReadAt: number
  userReadAt: number
  msgs: SupportMsg[]
}

type ThreadRow = {
  id: string
  user_id: string
  name: string
  email: string | null
  admin_read_at: string
  user_read_at: string
  created_at: string
  updated_at: string
}

type MsgRow = { id: string; thread_id: string; sender: 'user' | 'admin'; text: string; created_at: string }

const fromMsg = (r: MsgRow): SupportMsg => ({ id: r.id, from: r.sender, text: r.text, at: Date.parse(r.created_at) })

const fromThread = (r: ThreadRow, msgs: SupportMsg[]): SupportThread => ({
  id: r.id,
  userId: r.user_id,
  name: r.name,
  email: r.email ?? undefined,
  createdAt: Date.parse(r.created_at),
  updatedAt: Date.parse(r.updated_at),
  adminReadAt: Date.parse(r.admin_read_at),
  userReadAt: Date.parse(r.user_read_at),
  msgs,
})

const unread = (t: SupportThread, from: 'user' | 'admin', readAt: number) =>
  t.msgs.filter((m) => m.from === from && m.at > (readAt || 0)).length

async function threadWithMsgs(row: ThreadRow): Promise<SupportThread> {
  const { data } = await supabase.from('support_messages').select('*').eq('thread_id', row.id).order('created_at')
  return fromThread(row, ((data as MsgRow[] | null) ?? []).map(fromMsg))
}

async function fetchAllThreads(): Promise<SupportThread[]> {
  const { data, error } = await supabase.from('support_threads').select('*').order('updated_at', { ascending: false })
  if (error) return []
  const rows = (data as ThreadRow[] | null) ?? []
  if (!rows.length) return []
  const { data: msgs } = await supabase.from('support_messages').select('*').in('thread_id', rows.map((r) => r.id)).order('created_at')
  const all = (msgs as MsgRow[] | null) ?? []
  return rows.map((r) => fromThread(r, all.filter((m) => m.thread_id === r.id).map(fromMsg)))
}

async function ensureThread(user: User): Promise<ThreadRow> {
  const { data } = await supabase.from('support_threads').select('*').eq('user_id', user.id).maybeSingle()
  if (data) return data as ThreadRow
  const { data: created, error } = await supabase
    .from('support_threads')
    .insert({ user_id: user.id, name: user.name, email: user.email })
    .select('*')
    .single()
  if (!error) return created as ThreadRow
  const { data: again } = await supabase.from('support_threads').select('*').eq('user_id', user.id).maybeSingle()
  if (again) return again as ThreadRow
  throw new Error(error.message)
}

export const supportStore = {
  async sendUser(user: User, text: string) {
    const body = text.trim()
    if (!body) return
    const t = await ensureThread(user)
    const { error } = await supabase.from('support_messages').insert({ thread_id: t.id, sender: 'user', text: body })
    if (error) throw new Error(error.message)
    await supabase
      .from('support_threads')
      .update({ name: user.name, email: user.email, user_read_at: new Date().toISOString() })
      .eq('id', t.id)
  },
  async sendAdmin(threadId: string, text: string) {
    const body = text.trim()
    if (!body) return
    const { error } = await supabase.from('support_messages').insert({ thread_id: threadId, sender: 'admin', text: body })
    if (error) throw new Error(error.message)
    await supabase.from('support_threads').update({ admin_read_at: new Date().toISOString() }).eq('id', threadId)
  },
  async markUserRead(threadId: string) {
    await supabase.from('support_threads').update({ user_read_at: new Date().toISOString() }).eq('id', threadId)
  },
  async markAdminRead(threadId: string) {
    await supabase.from('support_threads').update({ admin_read_at: new Date().toISOString() }).eq('id', threadId)
  },
  unreadForAdmin: (t: SupportThread) => unread(t, 'user', t.adminReadAt),
  unreadForUser: (t: SupportThread) => unread(t, 'admin', t.userReadAt),
}

/** Admin: semua percakapan, polling tiap 2 detik. */
export function useSupportThreads() {
  const [threads, setThreads] = useState<SupportThread[]>([])
  useEffect(() => {
    let alive = true
    const tick = async () => {
      const next = await fetchAllThreads()
      if (alive) setThreads(next)
    }
    void tick()
    const id = setInterval(tick, 2000)
    return () => {
      alive = false
      clearInterval(id)
    }
  }, [])
  return threads
}

/** User: thread milik sendiri, polling tiap 2 detik. */
export function useMySupportThread() {
  const { user } = useAuth()
  const [thread, setThread] = useState<SupportThread | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      setThread(null)
      setLoading(false)
      return
    }
    let alive = true
    const tick = async () => {
      const { data } = await supabase.from('support_threads').select('*').eq('user_id', user.id).maybeSingle()
      if (!alive) return
      if (!data) {
        setThread(null)
        setLoading(false)
        return
      }
      const t = await threadWithMsgs(data as ThreadRow)
      if (alive) {
        setThread(t)
        setLoading(false)
      }
    }
    void tick()
    const id = setInterval(tick, 2000)
    return () => {
      alive = false
      clearInterval(id)
    }
  }, [user?.id])

  return { thread, loading }
}
