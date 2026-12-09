import { useEffect, useMemo, useState } from 'react'
import { PACKAGES, ADMIN_FEE, rupiah } from '../data'
import { useTalents } from '../talentStore'
import { getOrder, markOrderPaid, type Order } from '../orders'
import { Icon, useApp, Btn } from '../components/ui'

// Pola QR dekoratif (deterministik) untuk prototipe, bukan kode QR sungguhan.
function QR({ seed }: { seed: string }) {
  const N = 29
  const cells = useMemo(() => {
    let h = 0; for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0
    const rnd = () => { h = (h * 1664525 + 1013904223) >>> 0; return h / 2 ** 32 }
    const inFinder = (x: number, y: number) => (x < 8 && y < 8) || (x > N - 9 && y < 8) || (x < 8 && y > N - 9)
    const out: [number, number][] = []
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!inFinder(x, y) && rnd() > 0.52) out.push([x, y])
    return out
  }, [seed])
  const finder = (x: number, y: number) => (
    <g key={`${x}${y}`} transform={`translate(${x} ${y})`}><rect width="7" height="7" fill="#101624" /><rect x="1" y="1" width="5" height="5" fill="#fff" /><rect x="2" y="2" width="3" height="3" fill="#101624" /></g>
  )
  return (
    <svg viewBox={`-1 -1 ${N + 2} ${N + 2}`} className="size-full" shapeRendering="crispEdges" role="img" aria-label="Kode QRIS">
      <rect x="-1" y="-1" width={N + 2} height={N + 2} fill="#fff" />
      {cells.map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#101624" />)}
      {finder(0, 0)}{finder(N - 7, 0)}{finder(0, N - 7)}
    </svg>
  )
}

const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
const LIMIT = 15 * 60

export default function Pay({ params }: { params: URLSearchParams }) {
  const { go, toast } = useApp()
  const talents = useTalents()
  const id = params.get('order') || ''
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [now, setNow] = useState(Date.now())
  const [phase, setPhase] = useState<'wait' | 'check' | 'ok'>('wait')

  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t) }, [])
  useEffect(() => {
    let alive = true
    getOrder(id)
      .then((o) => { if (alive) { setOrder(o); setLoading(false) } })
      .catch(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [id])
  useEffect(() => { if (order?.status === 'paid' && phase === 'wait') go(`/chat?order=${order.id}`) }, [order?.status, order?.id, phase, go])

  if (loading) return <div className="mx-auto max-w-md px-5 pt-16 text-center"><p className="text-[12px] text-[#6b6b6b]">Memuat pesanan...</p></div>
  if (!order) return <div className="mx-auto max-w-md px-5 pt-16 text-center"><p className="font-bold">Pesanan tidak ditemukan</p><Btn className="mt-4 h-9 px-5" onClick={() => go('/')}>Ke beranda</Btn></div>
  const t = talents.find((x) => x.id === order.talentId)
  if (!t) return <div className="mx-auto max-w-md px-5 pt-16 text-center"><p className="font-bold">Talent tidak tersedia</p><p className="mt-1 text-[12px] text-[#6b6b6b]">Talent untuk pesanan ini sudah dihapus admin.</p><Btn className="mt-4 h-9 px-5" onClick={() => go('/')}>Cari talent lain</Btn></div>
  const p = PACKAGES.find((x) => x.id === order.pkg)!
  const left = Math.max(0, LIMIT - Math.floor((now - order.createdAt) / 1000))
  const expired = left === 0 && phase === 'wait'

  const pay = async () => {
    if (phase !== 'wait') return
    setPhase('check')
    try {
      await new Promise((r) => setTimeout(r, 900))
      const paid = await markOrderPaid(order.id, t.name)
      if (!paid) throw new Error('order tidak ditemukan')
      setOrder(paid)
      setPhase('ok')
      setTimeout(() => go(`/chat?order=${order.id}`), 1600)
    } catch {
      setPhase('wait')
      toast('Gagal memproses pembayaran. Coba lagi.')
    }
  }

  return (
    <div className="mx-auto grid w-full max-w-[820px] items-start gap-4 px-4 pt-6 sm:px-5 md:grid-cols-[1fr_300px]">
      <section className="stagger rounded-lg border border-line bg-white p-5 text-center sm:p-6">
        {phase === 'ok' ? (
          <div className="animate-pop py-10"><div className="mx-auto flex size-16 items-center justify-center rounded-full bg-[#00c954] text-white"><Icon n="check" size={32} /></div>
            <h2 className="mt-4 text-[20px] font-bold">Pembayaran berhasil</h2><p className="mt-1 text-[12px] text-[#6b6b6b]">Mengarahkan kamu ke ruang chat...</p></div>
        ) : (
          <>
            <div className="flex items-center justify-between"><h2 className="text-[14px] font-bold">Bayar dengan QRIS</h2><span className="rounded bg-ink px-2 py-0.5 text-[11px] font-bold tracking-wider text-white">QRIS</span></div>
            <p className="mt-1 text-left text-[11px] text-[#6b6b6b]">Scan dengan m-banking atau e-wallet apa pun (GoPay, OVO, DANA, ShopeePay, dll).</p>
            <div className={`relative mx-auto mt-5 size-[220px] rounded-xl border border-line p-3 transition ${expired || phase === 'check' ? 'opacity-30' : ''}`}><QR seed={order.id} />
              {expired && <div className="absolute inset-0 flex items-center justify-center text-[13px] font-bold text-brand">Kedaluwarsa</div>}</div>
            <p className="mt-4 text-[11px] text-[#6b6b6b]">Total pembayaran</p>
            <p className="text-[26px] font-bold text-brand">{rupiah(order.total)}</p>
            <p className="mt-1 text-[11px] text-[#6b6b6b]">{expired ? 'Waktu pembayaran habis' : <>Selesaikan dalam <b className="tabular-nums text-ink">{fmt(left)}</b></>}</p>
            {expired ? <Btn className="mt-5 h-10 w-full" onClick={() => go(`/order?talent=${order.talentId}`)}>Buat pesanan baru</Btn>
              : <Btn className="mt-5 h-10 w-full" disabled={phase === 'check'} onClick={pay}>{phase === 'check' ? 'Memeriksa pembayaran...' : 'Saya sudah bayar'}</Btn>}
            <p className="mt-3 text-[10px] text-[#999]">Prototipe: tombol di atas mensimulasikan pembayaran yang berhasil.</p>
          </>
        )}
      </section>
      <aside className="stagger rounded-lg border border-line bg-white p-4">
        <h3 className="text-[12px] font-bold">Detail Pesanan</h3>
        <button onClick={() => toast(`Kode pesanan ${order.id}`)} className="mt-1 text-[11px] font-semibold text-brand">{order.id}</button>
        <div className="mt-3 flex items-center gap-3"><img src={t.photo} alt="" className="size-11 rounded-md object-cover" /><div className="text-[12px]"><b>{t.name}</b><span className="block text-[10px] text-[#6b6b6b]">{p.label} · {order.dur} Jam · {order.time} WIB</span></div></div>
        <div className="my-3 border-t border-line" />
        <div className="space-y-1.5 text-[11px]"><div className="flex justify-between"><span className="text-[#6b6b6b]">Biaya Layanan</span><span>{rupiah(order.total - ADMIN_FEE)}</span></div><div className="flex justify-between"><span className="text-[#6b6b6b]">Biaya Admin</span><span>{rupiah(ADMIN_FEE)}</span></div></div>
        <div className="my-3 border-t border-line" /><div className="flex justify-between text-[12px] font-bold text-brand"><span className="text-ink">Total</span><span>{rupiah(order.total)}</span></div>
      </aside>
    </div>
  )
}
