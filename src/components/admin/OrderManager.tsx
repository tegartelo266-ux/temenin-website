import { useEffect, useMemo, useState } from 'react'
import { PACKAGES, rupiah } from '../../data'
import { useTalents } from '../../talentStore'
import { listAllOrders, setOrderStatus, type AdminOrder, type OrderStatus } from '../../orders'
import { Icon, useApp } from '../ui'

const LABEL: Record<OrderStatus, string> = {
  pending: 'Pending',
  paid: 'Dibayar',
  completed: 'Selesai',
  cancelled: 'Dibatalkan',
}

const TONE: Record<OrderStatus, string> = {
  pending: 'bg-[#fff4e5] text-[#b26a00]',
  paid: 'bg-[#eafaf0] text-[#0a8a3f]',
  completed: 'bg-[#eef2ff] text-[#3b5bdb]',
  cancelled: 'bg-brand-soft text-brand',
}

const when = (t: number) =>
  new Date(t).toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })

export default function OrderManager() {
  const { toast } = useApp()
  const talents = useTalents()
  const [orders, setOrders] = useState<AdminOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [q, setQ] = useState('')
  const [status, setStatus] = useState<'all' | OrderStatus>('all')

  const load = async (refresh = false) => {
    if (refresh) setRefreshing(true)
    try {
      setOrders(await listAllOrders())
    } catch {
      toast('Gagal memuat pesanan')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    void load()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const list = useMemo(() => {
    const s = q.trim().toLowerCase()
    return orders.filter((o) => {
      if (status !== 'all' && o.status !== status) return false
      if (!s) return true
      const talent = talents.find((t) => t.id === o.talentId)?.name ?? ''
      return [o.id, o.userName, o.userEmail, talent].some((v) => v.toLowerCase().includes(s))
    })
  }, [orders, q, status, talents])

  const pending = orders.filter((o) => o.status === 'pending').length
  const paid = orders.filter((o) => o.status === 'paid').length

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-[18px] font-bold">Pesanan</h2>
          <p className="text-[11px] text-[#6b6b6b]">Semua order dari user, beserta talent dan paketnya.</p>
        </div>
        <button onClick={() => void load(true)} disabled={refreshing} className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-line bg-white px-3 text-[11px] font-semibold text-[#4a4a4a] transition hover:bg-[#f8f8f8] disabled:opacity-60">
          <Icon n="grid" size={13} />{refreshing ? 'Memuat...' : 'Muat ulang'}
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-lg border border-line bg-white p-3"><p className="text-[18px] font-bold leading-none">{orders.length}</p><p className="mt-1 text-[9px] text-[#6b6b6b]">Total pesanan</p></div>
        <div className="rounded-lg border border-line bg-white p-3"><p className="text-[18px] font-bold leading-none text-[#b26a00]">{pending}</p><p className="mt-1 text-[9px] text-[#6b6b6b]">Menunggu bayar</p></div>
        <div className="rounded-lg border border-line bg-white p-3"><p className="text-[18px] font-bold leading-none text-[#0a8a3f]">{paid}</p><p className="mt-1 text-[9px] text-[#6b6b6b]">Sudah dibayar</p></div>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-[340px]">
          <Icon n="search" size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#999]" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari kode, user, atau talent..." className="h-10 w-full rounded-lg border border-line bg-white pl-9 pr-3 text-[12px] outline-none focus:border-brand" />
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value as 'all' | OrderStatus)} className="h-10 w-full rounded-lg border border-line bg-white px-3 text-[11px] outline-none focus:border-brand sm:w-[160px]">
          <option value="all">Semua status</option>
          <option value="pending">Pending</option>
          <option value="paid">Dibayar</option>
          <option value="completed">Selesai</option>
          <option value="cancelled">Dibatalkan</option>
        </select>
      </div>

      {loading ? (
        <div className="rounded-xl border border-line bg-white py-14 text-center text-[12px] text-[#6b6b6b]">Memuat pesanan...</div>
      ) : list.length ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((o) => {
            const talent = talents.find((t) => t.id === o.talentId)
            const pkg = PACKAGES.find((p) => p.id === o.pkg)
            return (
              <article key={o.id} className="rounded-xl border border-line bg-white p-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-[11px] font-semibold text-brand">{o.id}</p>
                    <p className="mt-0.5 text-[9px] text-[#999]">{when(o.createdAt)}</p>
                  </div>
                  <span className={`rounded-full px-2 py-0.5 text-[9px] font-semibold ${TONE[o.status]}`}>{LABEL[o.status]}</span>
                </div>

                <div className="mt-3 flex items-center gap-2.5">
                  {talent ? <img src={talent.photo} alt="" className={`h-10 w-9 rounded-lg object-cover ${talent.online ? '' : 'grayscale'}`} /> : <span className="flex h-10 w-9 items-center justify-center rounded-lg bg-[#f2f2f2] text-[10px] text-[#999]">?</span>}
                  <div className="min-w-0 flex-1">
                    <b className="block truncate text-[12px]">{talent?.name ?? o.talentId}</b>
                    <span className="block truncate text-[10px] text-[#6b6b6b]">{pkg?.label ?? o.pkg} · {o.dur} jam · {o.time} WIB</span>
                  </div>
                </div>

                <div className="mt-3 flex items-end justify-between gap-2 border-t border-line pt-2">
                  <div className="min-w-0">
                    <span className="text-[9px] text-[#6b6b6b]">Pemesan</span>
                    <b className="block truncate text-[11px]">{o.userName}</b>
                    <span className="block truncate text-[9px] text-[#999]">{o.userEmail}</span>
                  </div>
                  <div className="shrink-0 text-right">
                    <span className="text-[9px] text-[#6b6b6b]">Total</span>
                    <b className="block text-[12px] text-brand">{rupiah(o.total)}</b>
                  </div>
                </div>

                <div className="mt-2">
                  <select
                    value={o.status}
                    onChange={async (e) => {
                      const next = e.target.value as OrderStatus
                      try {
                        await setOrderStatus(o.id, next)
                        setOrders((prev) => prev.map((x) => (x.id === o.id ? { ...x, status: next } : x)))
                        toast(`Status ${o.id} → ${LABEL[next]}`)
                      } catch {
                        toast('Gagal mengubah status')
                      }
                    }}
                    className="h-8 w-full rounded-md border border-line bg-white px-2 text-[10px] outline-none focus:border-brand"
                  >
                    <option value="pending">Pending</option>
                    <option value="paid">Dibayar</option>
                    <option value="completed">Selesai</option>
                    <option value="cancelled">Dibatalkan</option>
                  </select>
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-line bg-white py-14 text-center">
          <p className="text-[13px] font-semibold">Belum ada pesanan</p>
          <p className="mt-1 text-[11px] text-[#6b6b6b]">{orders.length ? 'Coba ubah filter atau kata kunci.' : 'Pesanan yang dibuat user akan muncul di sini.'}</p>
        </div>
      )}
    </div>
  )
}
