import { supabase } from './lib/supabase'

export type ChatMsg = { from: 'me' | 'talent'; text: string; at: number }
export type OrderStatus = 'pending' | 'paid' | 'completed' | 'cancelled'

export type Order = {
  id: string
  userId: string
  talentId: string
  pkg: string
  dur: number
  time: string
  note: string
  total: number
  status: OrderStatus
  createdAt: number
  paidAt?: number
  msgs: ChatMsg[]
}

export type AdminOrder = Order & { userName: string; userEmail: string }

type OrderRow = {
  id: string
  user_id: string
  talent_id: string
  package: string
  duration: number
  start_time: string
  note: string
  total: number
  status: OrderStatus
  created_at: string
  paid_at: string | null
}

type MsgRow = { id: string; order_id: string; sender: 'user' | 'talent'; text: string; created_at: string }

const msgFromRow = (r: MsgRow): ChatMsg => ({
  from: r.sender === 'user' ? 'me' : 'talent',
  text: r.text,
  at: Date.parse(r.created_at),
})

const fromRow = (r: OrderRow, msgs: ChatMsg[] = []): Order => ({
  id: r.id,
  userId: r.user_id,
  talentId: r.talent_id,
  pkg: r.package,
  dur: r.duration,
  time: r.start_time,
  note: r.note,
  total: r.total,
  status: r.status,
  createdAt: Date.parse(r.created_at),
  paidAt: r.paid_at ? Date.parse(r.paid_at) : undefined,
  msgs,
})

export async function createOrder(input: {
  id: string
  userId: string
  talentId: string
  pkg: string
  dur: number
  time: string
  note: string
  total: number
}) {
  const { error } = await supabase.from('orders').insert({
    id: input.id,
    user_id: input.userId,
    talent_id: input.talentId,
    package: input.pkg,
    duration: input.dur,
    start_time: input.time,
    note: input.note,
    total: input.total,
    status: 'pending',
  })
  if (error) throw new Error(error.message)
}

export async function getOrder(id: string): Promise<Order | null> {
  const { data, error } = await supabase.from('orders').select('*').eq('id', id).maybeSingle()
  if (error) throw new Error(error.message)
  if (!data) return null
  const { data: msgs } = await supabase.from('order_messages').select('*').eq('order_id', id).order('created_at')
  return fromRow(data as OrderRow, ((msgs as MsgRow[] | null) ?? []).map(msgFromRow))
}

export async function myOrders(userId: string): Promise<Order[]> {
  const { data, error } = await supabase.from('orders').select('*').eq('user_id', userId).order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  const rows = (data as OrderRow[] | null) ?? []
  if (!rows.length) return []
  const ids = rows.map((r) => r.id)
  const { data: msgs } = await supabase.from('order_messages').select('*').in('order_id', ids).order('created_at')
  const all = (msgs as MsgRow[] | null) ?? []
  return rows.map((r) => fromRow(r, all.filter((m) => m.order_id === r.id).map(msgFromRow)))
}

export async function addOrderMessage(orderId: string, from: 'me' | 'talent', text: string) {
  const { error } = await supabase.from('order_messages').insert({ order_id: orderId, sender: from === 'me' ? 'user' : 'talent', text })
  if (error) throw new Error(error.message)
}

export async function markOrderPaid(id: string, talentName: string): Promise<Order | null> {
  const { error } = await supabase.from('orders').update({ status: 'paid', paid_at: new Date().toISOString() }).eq('id', id)
  if (error) throw new Error(error.message)
  await addOrderMessage(id, 'talent', `Hai! Aku ${talentName}. Makasih udah order ya, mau cerita apa hari ini?`)
  return getOrder(id)
}

export async function listAllOrders(): Promise<AdminOrder[]> {
  const { data, error } = await supabase.from('orders').select('*').order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  const rows = (data as OrderRow[] | null) ?? []
  if (!rows.length) return []
  const ids = rows.map((r) => r.id)
  const userIds = [...new Set(rows.map((r) => r.user_id))]
  const [{ data: msgs }, { data: profiles }] = await Promise.all([
    supabase.from('order_messages').select('*').in('order_id', ids).order('created_at'),
    supabase.from('profiles').select('id,name,email').in('id', userIds),
  ])
  const all = (msgs as MsgRow[] | null) ?? []
  const people = new Map((profiles ?? []).map((p) => [p.id as string, p as { id: string; name: string | null; email: string | null }]))
  return rows.map((r) => ({
    ...fromRow(r, all.filter((m) => m.order_id === r.id).map(msgFromRow)),
    userName: people.get(r.user_id)?.name || 'User',
    userEmail: people.get(r.user_id)?.email || '',
  }))
}

export async function listOrderMessages(orderId: string): Promise<ChatMsg[]> {
  const { data, error } = await supabase.from('order_messages').select('*').eq('order_id', orderId).order('created_at')
  if (error) throw new Error(error.message)
  return ((data as MsgRow[] | null) ?? []).map(msgFromRow)
}

export async function listTalentOrders(talentId: string): Promise<AdminOrder[]> {
  const { data, error } = await supabase.from('orders').select('*').eq('talent_id', talentId).order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  const rows = (data as OrderRow[] | null) ?? []
  if (!rows.length) return []
  const ids = rows.map((r) => r.id)
  const userIds = [...new Set(rows.map((r) => r.user_id))]
  const [{ data: msgs }, { data: profiles }] = await Promise.all([
    supabase.from('order_messages').select('*').in('order_id', ids).order('created_at'),
    supabase.from('profiles').select('id,name,email').in('id', userIds),
  ])
  const all = (msgs as MsgRow[] | null) ?? []
  const people = new Map((profiles ?? []).map((p) => [p.id as string, p as { id: string; name: string | null; email: string | null }]))
  return rows.map((r) => ({
    ...fromRow(r, all.filter((m) => m.order_id === r.id).map(msgFromRow)),
    userName: people.get(r.user_id)?.name || 'User',
    userEmail: people.get(r.user_id)?.email || '',
  }))
}

export async function setOrderStatus(id: string, status: OrderStatus) {
  const { error } = await supabase.from('orders').update({ status }).eq('id', id)
  if (error) throw new Error(error.message)
}
