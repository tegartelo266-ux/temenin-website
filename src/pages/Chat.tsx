import { useEffect, useRef, useState } from 'react'
import { PACKAGES } from '../data'
import { useTalents } from '../talentStore'
import { addOrderMessage, listOrderMessages, myOrders, type Order } from '../orders'
import { useAuth } from '../auth'
import { Icon, useApp, Btn, Modal } from '../components/ui'

const GATE_LABEL = { chat: 'Chatting', call: 'Telepon', vc: 'Video Call' } as const

const clock = (t: number) => new Date(t).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
const hms = (s: number) => [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map((n) => String(n).padStart(2, '0')).join(':')

export default function Chat({ params }: { params: URLSearchParams }) {
  const { user } = useAuth()
  const { go, toast } = useApp()
  const talents = useTalents()
  const [list, setList] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [id, setId] = useState(params.get('order') || '')
  const [val, setVal] = useState('')
  const [now, setNow] = useState(Date.now())
  const [call, setCall] = useState<null | 'call' | 'vc'>(null)
  const [callSec, setCallSec] = useState(0)
  const [gate, setGate] = useState<null | 'chat' | 'call' | 'vc'>(null)
  const end = useRef<HTMLDivElement>(null)
  const order = list.find((o) => o.id === id)

  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t) }, [])
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }) }, [order?.msgs.length, id])
  useEffect(() => { if (!call) return setCallSec(0); const t = setInterval(() => setCallSec((s) => s + 1), 1000); return () => clearInterval(t) }, [call])

  useEffect(() => {
    if (!user) return
    let alive = true
    myOrders(user.id)
      .then((rows) => {
        if (!alive) return
        const paid = rows.filter((o) => o.status === 'paid')
        setList(paid)
        if (!params.get('order') && paid.length) setId(paid[0].id)
      })
      .catch(() => { if (alive) toast('Gagal memuat chat') })
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [user?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!order?.id) return
    const orderId = order.id
    let alive = true
    const tick = async () => {
      try {
        const msgs = await listOrderMessages(orderId)
        if (alive) setList((l) => l.map((x) => (x.id === orderId ? { ...x, msgs } : x)))
      } catch {
        /* abaikan */
      }
    }
    const id = setInterval(tick, 2500)
    return () => {
      alive = false
      clearInterval(id)
    }
  }, [order?.id])

  if (loading) return <div className="mx-auto max-w-md px-5 pt-16 text-center"><p className="text-[12px] text-[#6b6b6b]">Memuat chat...</p></div>

  if (!list.length) return (
    <div className="mx-auto max-w-md animate-pop px-5 pt-16 text-center">
      <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-brand-soft text-brand"><Icon n="chat" size={28} /></div>
      <h2 className="mt-4 text-[18px] font-bold">Belum ada chat</h2>
      <p className="mt-1 text-[12px] text-[#6b6b6b]">Pesan talent dan bayar dengan QRIS, lalu ruang chat akan terbuka di sini.</p>
      <Btn className="mt-5 h-10 px-6" onClick={() => go('/')}>Cari talent</Btn>
    </div>
  )
  const o = order || list[0]
  const t = talents.find((x) => x.id === o.talentId)
  const pkg = PACKAGES.find((x) => x.id === o.pkg)!
  const remain = Math.max(0, Math.floor(((o.paidAt || 0) + o.dur * 3600_000 - now) / 1000))
  const over = remain === 0

  if (!t) return (
    <div className="mx-auto max-w-md px-5 pt-16 text-center">
      <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-brand-soft text-brand"><Icon n="chat" size={28} /></div>
      <h2 className="mt-4 text-[18px] font-bold">Talent tidak tersedia</h2>
      <p className="mt-1 text-[12px] text-[#6b6b6b]">Talent untuk sesi chat ini sudah dihapus admin.</p>
      <Btn className="mt-5 h-10 px-6" onClick={() => go('/')}>Cari talent lain</Btn>
    </div>
  )

  const tryCall = (kind: 'call' | 'vc') => {
    if (over) return
    if (o.pkg !== kind) return setGate(kind)
    setCall(kind)
  }

  const send = async (e: React.FormEvent) => {
    e.preventDefault()
    const text = val.trim()
    if (!text || over) return
    if (o.pkg !== 'chat') return setGate('chat')
    const mine = { from: 'me' as const, text, at: Date.now() }
    setList((l) => l.map((x) => (x.id === o.id ? { ...x, msgs: [...x.msgs, mine] } : x)))
    setVal('')
    try {
      await addOrderMessage(o.id, 'me', text)
    } catch {
      toast('Gagal mengirim pesan')
    }
  }

  return (
    <>
    <div className="mx-auto flex h-[calc(100dvh-92px)] min-h-[460px] w-[calc(100%-2rem)] max-w-[1000px] flex-col overflow-hidden rounded-xl border border-line bg-white sm:w-[calc(100%-2.5rem)] md:grid md:h-[calc(100dvh-110px)] md:min-h-[520px] md:grid-cols-[260px_1fr]">
      <aside className={`${list.length > 1 ? '' : 'hidden md:block'} shrink-0 border-b border-line md:max-h-none md:overflow-auto md:border-b-0 md:border-r`}>
        <p className="px-4 pb-2 pt-3 text-[12px] font-bold md:py-3">Chat saya</p>
        <div className="flex gap-2 overflow-x-auto px-3 pb-3 md:block md:overflow-visible md:p-0">
          {list.map((x) => { const tt = talents.find((y) => y.id === x.talentId); if (!tt) return null; const last = x.msgs[x.msgs.length - 1]
            return (
              <button key={x.id} onClick={() => { setId(x.id); setCall(null) }} className={`flex w-auto shrink-0 items-center gap-2 rounded-full border px-2.5 py-1.5 text-left transition md:w-full md:gap-3 md:rounded-none md:border-0 md:px-4 md:py-3 ${x.id === o.id ? 'border-brand-line bg-brand-soft' : 'border-line hover:bg-brand-soft'}`}>
                <img src={tt.photo} alt="" className="size-7 rounded-full object-cover md:size-10" />
                <span className="min-w-0 md:flex-1"><b className="block text-[12px]">{tt.name}</b><span className="hidden truncate text-[11px] text-[#6b6b6b] md:block">{last?.text}</span></span>
              </button>) })}
        </div>
      </aside>
      <section className="relative flex min-h-0 flex-1 flex-col">
        <header className="flex items-center gap-2.5 border-b border-line px-3 py-3 sm:gap-3 sm:px-4">
          <img src={t.photo} alt="" className="size-9 shrink-0 rounded-full object-cover sm:size-10" />
          <div className="min-w-0 flex-1"><b className="block truncate text-[13px]">{t.name}</b><span className="flex items-center gap-1 truncate text-[10px] text-[#6b6b6b]"><i className={`size-1.5 shrink-0 rounded-full ${over ? 'bg-[#999]' : 'bg-[#00c954]'}`} /><span className="truncate">{over ? 'Sesi selesai' : `${pkg.label} · sisa ${hms(remain)}`}</span></span></div>
          {!over && (
            <div className="flex shrink-0 items-center gap-1">
              <button onClick={() => tryCall('call')} className="h-8 rounded-full border border-[#ff7597] bg-white px-2.5 text-[10px] font-semibold text-brand transition hover:bg-brand-soft">Telepon</button>
              <button onClick={() => tryCall('vc')} className="h-8 rounded-full border border-[#ff7597] bg-white px-2.5 text-[10px] font-semibold text-brand transition hover:bg-brand-soft">Video</button>
            </div>
          )}
        </header>
        <div className="flex-1 space-y-2.5 overflow-auto bg-[#f8f8f8] p-4">
          <p className="mx-auto w-fit rounded-full bg-white px-3 py-1 text-[10px] text-[#6b6b6b] shadow-sm">Sesi dimulai {clock(o.paidAt!)} · {o.dur} jam · kode {o.id}</p>
          {o.msgs.map((m, i) => (
            <div key={i} className={`flex animate-slide-up ${m.from === 'me' ? 'justify-end' : ''}`}>
              <div className={`max-w-[75%] rounded-2xl px-3.5 py-2 text-[13px] leading-relaxed shadow-sm ${m.from === 'me' ? 'rounded-br-sm bg-brand text-white' : 'rounded-bl-sm bg-white'}`}>{m.text}<span className={`mt-0.5 block text-right text-[9px] ${m.from === 'me' ? 'text-white/70' : 'text-[#999]'}`}>{clock(m.at)}</span></div>
            </div>))}
          {o.msgs.length > 0 && o.msgs[o.msgs.length - 1].from === 'me' && <p className="w-fit animate-fade rounded-2xl bg-white px-3.5 py-2 text-[12px] text-[#999] shadow-sm">Menunggu balasan {t.name}...</p>}
          <div ref={end} />
        </div>
        {over ? (
          <div className="flex items-center justify-between gap-3 border-t border-line p-3"><p className="text-[12px] text-[#6b6b6b]">Waktu sesi habis. Mau lanjut ngobrol?</p><Btn className="h-9 px-5" onClick={() => go(`/order?talent=${t.id}`)}>Order lagi</Btn></div>
        ) : (
          <form onSubmit={send} className="flex gap-2 border-t border-line p-3">
            <input value={val} onChange={(e) => setVal(e.target.value)} placeholder="Tulis pesan..." className="h-11 min-w-0 flex-1 rounded-full border border-line px-4 text-[13px] outline-none focus:border-brand sm:h-10" />
            <button aria-label="Kirim" className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand text-white transition hover:bg-brand-dark active:scale-90 sm:size-10"><Icon n="send" size={16} /></button>
          </form>
        )}
        {call && (
          <div className="absolute inset-0 z-10 flex animate-fade flex-col items-center justify-center bg-ink text-white">
            {call === 'vc' && <img src={t.photo} alt="" className="absolute inset-0 size-full object-cover opacity-50" />}
            <div className="relative flex flex-col items-center">
              <img src={t.photo} alt="" className="size-24 rounded-full object-cover ring-4 ring-white/20" />
              <p className="mt-4 text-[18px] font-bold">{t.name}</p>
              <p className="mt-1 text-[12px] tabular-nums opacity-80">{callSec < 3 ? 'Menghubungkan...' : `${call === 'vc' ? 'Video call' : 'Telepon'} · ${hms(callSec - 3).slice(3)}`}</p>
              <span className="mt-2 rounded-full bg-white/10 px-2.5 py-0.5 text-[9px] font-semibold tracking-wide">SIMULASI · tanpa audio/video</span>
              <button onClick={() => { setCall(null); toast('Panggilan berakhir') }} className="mt-10 flex h-12 items-center justify-center rounded-full bg-[#e5173f] px-8 text-[13px] font-semibold transition active:scale-95">Akhiri</button>
            </div>
          </div>
        )}
      </section>
    </div>
    {gate && (
      <Modal onClose={() => setGate(null)}>
        <div className="p-6 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-brand-soft text-brand">
            <Icon n={gate === 'chat' ? 'chat' : 'user'} size={24} />
          </div>
          <h3 className="mt-4 text-[17px] font-bold">
            {gate === 'chat' ? 'Chat hanya untuk paket Chatting' : gate === 'call' ? 'Telepon hanya untuk paket Telepon' : 'Video call hanya untuk paket Video Call'}
          </h3>
          <p className="mt-2 text-[12px] leading-relaxed text-[#6b6b6b]">
            Kamu sedang memesan paket <b className="text-ink">{pkg.label}</b>. Untuk {gate === 'chat' ? 'mengirim chat' : gate === 'call' ? 'telepon' : 'video call'}, pesan paket {GATE_LABEL[gate]} dulu ya.
          </p>
          <div className="mt-5 space-y-2">
            <Btn className="h-10 w-full" onClick={() => { setGate(null); go(`/order?talent=${t.id}&pkg=${gate}`) }}>Pesan paket {GATE_LABEL[gate]}</Btn>
            <Btn variant="outline" className="h-10 w-full" onClick={() => setGate(null)}>Nanti saja</Btn>
          </div>
        </div>
      </Modal>
    )}
    </>
  )
}
