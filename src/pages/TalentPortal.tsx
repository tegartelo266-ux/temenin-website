import { useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../auth'
import { PACKAGES, rupiah } from '../data'
import { useTalents } from '../talentStore'
import { addOrderMessage, listTalentOrders, type AdminOrder, type OrderStatus } from '../orders'
import { Icon, useApp, Btn } from '../components/ui'

const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: 'Pending',
  paid: 'Dibayar',
  completed: 'Selesai',
  cancelled: 'Dibatalkan',
}

const STATUS_TONE: Record<OrderStatus, string> = {
  pending: 'bg-[#fff4e5] text-[#b26a00]',
  paid: 'bg-[#eafaf0] text-[#0a8a3f]',
  completed: 'bg-[#eef2ff] text-[#3b5bdb]',
  cancelled: 'bg-brand-soft text-brand',
}

const clock = (t: number) => new Date(t).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
const hms = (s: number) => [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map((n) => String(n).padStart(2, '0')).join(':')
const initials = (name: string) => name.split(' ').map((s) => s[0]).join('').slice(0, 2).toUpperCase()

export default function TalentPortal() {
  const { user, signOut } = useAuth()
  const { go, toast } = useApp()
  const talents = useTalents()
  const [account, setAccount] = useState<{ talent_id: string; email: string } | null>(null)
  const [accountLoading, setAccountLoading] = useState(true)
  const [orders, setOrders] = useState<AdminOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [activeId, setActiveId] = useState('')
  const [val, setVal] = useState('')
  const [call, setCall] = useState<null | 'call' | 'vc'>(null)
  const [callSec, setCallSec] = useState(0)
  const box = useRef<HTMLDivElement>(null)

  const talent = account ? talents.find((t) => t.id === account.talent_id) : undefined
  const order = orders.find((o) => o.id === activeId)

  useEffect(() => {
    if (!user) return
    let alive = true
    supabase.from('talent_accounts').select('talent_id,email').eq('user_id', user.id).maybeSingle().then(({ data }) => {
      if (alive) {
        setAccount((data as { talent_id: string; email: string } | null) ?? null)
        setAccountLoading(false)
      }
    })
    return () => { alive = false }
  }, [user?.id])

  useEffect(() => {
    if (!account) return
    let alive = true
    const tick = async () => {
      try {
        const next = await listTalentOrders(account.talent_id)
        if (alive) {
          setOrders(next)
          setLoading(false)
        }
      } catch {
        if (alive) setLoading(false)
      }
    }
    void tick()
    const id = setInterval(tick, 3000)
    return () => { alive = false; clearInterval(id) }
  }, [account?.talent_id])

  useEffect(() => {
    const el = box.current
    if (el) el.scrollTop = el.scrollHeight
  }, [order?.msgs.length, activeId])

  useEffect(() => {
    if (!call) return setCallSec(0)
    const t = setInterval(() => setCallSec((s) => s + 1), 1000)
    return () => clearInterval(t)
  }, [call])

  const send = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!order || !val.trim()) return
    const text = val.trim()
    setOrders((prev) => prev.map((x) => (x.id === order.id ? { ...x, msgs: [...x.msgs, { from: 'talent' as const, text, at: Date.now() }] } : x)))
    setVal('')
    try {
      await addOrderMessage(order.id, 'talent', text)
    } catch {
      toast('Gagal mengirim pesan')
    }
  }

  return (
    <div className="min-h-screen bg-[#f4f5f7]">
      <header className="sticky top-0 z-30 border-b border-line bg-white">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <button onClick={() => go('/')} className="text-[20px] font-bold tracking-tight text-brand">Temenin</button>
            <span className="rounded-full bg-brand px-2 py-0.5 text-[9px] font-bold tracking-wider text-white">TALENT</span>
            <span className="hidden truncate text-[11px] text-[#6b6b6b] sm:inline">· {talent?.name ?? user?.name}</span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => go('/')} className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-3 text-[11px] font-semibold text-[#4a4a4a] transition hover:bg-[#f8f8f8]"><Icon n="home" size={13} />Lihat website</button>
            <button onClick={async () => { await signOut(); go('/') }} className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#ffd0d8] px-3 text-[11px] font-semibold text-brand transition hover:bg-brand-soft">Keluar</button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1100px] px-4 py-5 sm:px-6">
        {accountLoading ? (
          <p className="py-20 text-center text-[12px] text-[#6b6b6b]">Memuat akun talent...</p>
        ) : !account ? (
          <div className="mx-auto max-w-md rounded-xl border border-dashed border-[#ffd5e2] bg-white px-6 py-12 text-center">
            <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-brand-soft text-brand"><Icon n="user" size={24} /></div>
            <h1 className="mt-4 text-[17px] font-bold">Akun talent belum terhubung</h1>
            <p className="mt-1 text-[12px] leading-relaxed text-[#6b6b6b]">Hubungi admin Temenin untuk menautkan akun ini ke data talent.</p>
          </div>
        ) : !talent ? (
          <p className="py-20 text-center text-[12px] text-[#6b6b6b]">Memuat data talent...</p>
        ) : (
          <>
            <div className="mb-4 flex items-end justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-brand">Portal talent</p>
                <h1 className="mt-1 text-[22px] font-bold">Halo, {talent.name}</h1>
                <p className="text-[11px] text-[#6b6b6b]">Pesanan dan chat dari user muncul di sini.</p>
              </div>
              <span className="hidden rounded-full border border-line bg-white px-3 py-1 text-[10px] font-semibold text-[#6b6b6b] sm:block">{account.email}</span>
            </div>

            <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
              <aside className={`${order ? 'hidden lg:block' : ''} space-y-2 lg:max-h-[calc(100dvh-160px)] lg:overflow-auto`}>
                <div className="flex items-center justify-between">
                  <h2 className="text-[13px] font-bold">Pesanan</h2>
                  <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[10px] font-semibold text-brand">{orders.length}</span>
                </div>
                {loading ? (
                  <p className="rounded-xl border border-line bg-white py-10 text-center text-[11px] text-[#6b6b6b]">Memuat pesanan...</p>
                ) : orders.length ? (
                  orders.map((o) => (
                    <button key={o.id} onClick={() => setActiveId(o.id)} className={`w-full rounded-xl border bg-white p-3 text-left transition ${activeId === o.id ? 'border-brand-line bg-brand-soft' : 'border-line hover:border-[#ff7597]'}`}>
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <b className="block truncate text-[12px]">{o.userName}</b>
                          <span className="block truncate text-[10px] text-[#6b6b6b]">{PACKAGES.find((p) => p.id === o.pkg)?.label ?? o.pkg} · {o.dur} jam</span>
                        </div>
                        <span className={`shrink-0 rounded-full px-2 py-0.5 text-[9px] font-semibold ${STATUS_TONE[o.status]}`}>{STATUS_LABEL[o.status]}</span>
                      </div>
                      <div className="mt-1.5 flex items-center justify-between text-[9px] text-[#999]">
                        <span>{o.time} WIB · {o.id}</span>
                        <span>{rupiah(o.total)}</span>
                      </div>
                    </button>
                  ))
                ) : (
                  <p className="rounded-xl border border-dashed border-line bg-white px-4 py-10 text-center text-[11px] text-[#6b6b6b]">Belum ada pesanan.</p>
                )}
              </aside>

              <section className={`${order ? 'flex' : 'hidden lg:flex'} h-[calc(100dvh-140px)] min-h-[480px] flex-col overflow-hidden rounded-xl border border-line bg-white`}>
                {order ? (
                  <div className="relative flex min-h-0 flex-1 flex-col">
                    <header className="border-b border-line">
                      <div className="flex items-center gap-2.5 px-3 py-3 sm:px-4">
                        <button onClick={() => setActiveId('')} className="flex size-8 items-center justify-center rounded-full text-[#6b6b6b] transition hover:bg-[#f2f2f2] lg:hidden" aria-label="Kembali"><Icon n="chevron" size={16} className="rotate-90" /></button>
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand text-[11px] font-bold text-white">{initials(order.userName)}</span>
                        <div className="min-w-0 flex-1">
                          <b className="block truncate text-[13px]">{order.userName}</b>
                          <span className="block truncate text-[10px] text-[#6b6b6b]">{order.userEmail}</span>
                        </div>
                        {order.pkg !== 'chat' && (order.status === 'paid' || order.status === 'completed') && (
                          <Btn variant="outline" className="h-8 shrink-0 px-3 text-[10px]" onClick={() => setCall(order.pkg as 'call' | 'vc')}>{order.pkg === 'vc' ? 'Video Call' : 'Telepon'}</Btn>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line bg-[#fafafa] px-4 py-2 text-[10px] text-[#6b6b6b]">
                        <span>{PACKAGES.find((p) => p.id === order.pkg)?.label ?? order.pkg}</span>
                        <span>{order.dur} jam</span>
                        <span>{order.time} WIB</span>
                        <span>{rupiah(order.total)}</span>
                        <span className={`rounded-full px-2 py-0.5 text-[9px] font-semibold ${STATUS_TONE[order.status]}`}>{STATUS_LABEL[order.status]}</span>
                      </div>
                      {order.note && <p className="border-t border-line bg-[#fffdf5] px-4 py-2 text-[10px] leading-relaxed text-[#6b6b6b]">Catatan user: {order.note}</p>}
                    </header>

                    <div ref={box} className="flex-1 space-y-2.5 overflow-auto bg-[#f8f8f8] p-4">
                      <p className="mx-auto w-fit rounded-full bg-white px-3 py-1 text-[10px] text-[#6b6b6b] shadow-sm">Order {order.id} · {order.dur} jam · {order.time} WIB</p>
                      {order.msgs.map((m) => (
                        <div key={`${m.at}-${m.text}`} className={`flex ${m.from === 'talent' ? 'justify-end' : ''}`}>
                          <div className={`max-w-[75%] rounded-2xl px-3.5 py-2 text-[13px] leading-relaxed shadow-sm ${m.from === 'talent' ? 'rounded-br-sm bg-brand text-white' : 'rounded-bl-sm bg-white'}`}>
                            {m.text}
                            <span className={`mt-0.5 block text-right text-[9px] ${m.from === 'talent' ? 'text-white/70' : 'text-[#999]'}`}>{clock(m.at)}</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <form onSubmit={send} className="flex gap-2 border-t border-line p-3">
                      <input value={val} onChange={(e) => setVal(e.target.value)} placeholder="Tulis pesan ke user..." className="h-11 min-w-0 flex-1 rounded-full border border-line px-4 text-[13px] outline-none focus:border-brand sm:h-10" />
                      <button aria-label="Kirim" className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand text-white transition active:scale-90 sm:size-10"><Icon n="send" size={16} /></button>
                    </form>

                    {call && (
                      <div className="absolute inset-0 z-10 flex animate-fade flex-col items-center justify-center bg-ink text-white">
                        {call === 'vc' && <div className="absolute inset-0 bg-gradient-to-br from-[#1b2333] to-[#3b0f22]" />}
                        <div className="relative flex flex-col items-center">
                          <span className="flex size-24 items-center justify-center rounded-full bg-brand text-[28px] font-bold ring-4 ring-white/20">{initials(order.userName)}</span>
                          <p className="mt-4 text-[18px] font-bold">{order.userName}</p>
                          <p className="mt-1 text-[12px] tabular-nums opacity-80">{callSec < 3 ? 'Menghubungkan...' : `${call === 'vc' ? 'Video call' : 'Telepon'} · ${hms(callSec - 3).slice(3)}`}</p>
                          <span className="mt-2 rounded-full bg-white/10 px-2.5 py-0.5 text-[9px] font-semibold tracking-wide">SIMULASI · tanpa audio/video</span>
                          <button onClick={() => { setCall(null); toast('Panggilan berakhir') }} className="mt-10 flex h-12 items-center justify-center rounded-full bg-[#e5173f] px-8 text-[13px] font-semibold transition active:scale-95">Akhiri</button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="m-auto max-w-[280px] px-6 text-center">
                    <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-brand-soft text-brand"><Icon n="chat" size={26} /></div>
                    <p className="mt-3 text-[13px] font-semibold">Pilih pesanan</p>
                    <p className="mt-1 text-[11px] leading-relaxed text-[#6b6b6b]">Detail user, paket, chat, dan tombol panggilan ada di sini.</p>
                  </div>
                )}
              </section>
            </div>
          </>
        )}
      </main>
    </div>
  )
}
