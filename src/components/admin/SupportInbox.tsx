import { useEffect, useRef, useState } from 'react'
import { supportStore, useSupportThreads } from '../../supportStore'
import { Icon, useApp } from '../ui'

const clock = (t: number) => new Date(t).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
const initials = (name: string) => name.split(' ').map((s) => s[0]).join('').slice(0, 2).toUpperCase()

export default function SupportInbox({ initialActive }: { initialActive?: string | null }) {
  const { toast } = useApp()
  const threads = useSupportThreads()
  const sorted = [...threads].sort((a, b) => b.updatedAt - a.updatedAt)
  const [active, setActive] = useState<string | null>(initialActive ?? null)
  const [val, setVal] = useState('')
  const thread = sorted.find((t) => t.id === active)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (active) supportStore.markAdminRead(active)
  }, [active, thread?.msgs.length])

  useEffect(() => {
    const el = box.current
    if (el) el.scrollTop = el.scrollHeight
  }, [thread?.msgs.length, active])

  const send = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!thread || !val.trim()) return
    const body = val
    setVal('')
    try {
      await supportStore.sendAdmin(thread.id, body)
    } catch {
      toast('Gagal mengirim balasan')
    }
  }

  return (
    <div className="space-y-3">
      <div>
        <h2 className="text-[18px] font-bold">Chat keluhan</h2>
        <p className="text-[11px] text-[#6b6b6b]">Pesan dari widget “Chat admin” di website. Balasanmu langsung muncul di widget pengunjung.</p>
      </div>

      <div className="grid h-[calc(100dvh-240px)] min-h-[440px] overflow-hidden rounded-xl border border-line bg-white md:grid-cols-[300px_1fr]">
        <aside className={`${thread ? 'hidden md:block' : ''} overflow-auto border-line md:border-r`}>
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <b className="text-[12px]">Chat masuk</b>
            <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[10px] font-semibold text-brand">{threads.length}</span>
          </div>
          {sorted.length ? (
            sorted.map((t) => {
              const u = supportStore.unreadForAdmin(t)
              const last = t.msgs[t.msgs.length - 1]
              return (
                <button key={t.id} onClick={() => setActive(t.id)} className={`flex w-full items-center gap-3 border-b border-line px-4 py-3 text-left transition hover:bg-brand-soft ${active === t.id ? 'bg-brand-soft' : ''}`}>
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand text-[11px] font-bold text-white">{initials(t.name)}</span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <b className="truncate text-[12px]">{t.name}</b>
                      <span className="shrink-0 text-[9px] text-[#999]">{clock(t.updatedAt)}</span>
                    </span>
                    <span className="mt-0.5 flex items-center justify-between gap-2">
                      <span className="truncate text-[10px] text-[#6b6b6b]">{last.from === 'admin' ? 'Kamu: ' : ''}{last.text}</span>
                      {u > 0 && <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-brand text-[9px] font-bold text-white">{u > 9 ? '9+' : u}</span>}
                    </span>
                  </span>
                </button>
              )
            })
          ) : (
            <div className="px-5 py-12 text-center">
              <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-brand-soft text-brand"><Icon n="inbox" size={22} /></div>
              <p className="mt-3 text-[12px] font-semibold">Belum ada pesan</p>
              <p className="mt-1 text-[10px] leading-relaxed text-[#6b6b6b]">Buka website di tab lain, login sebagai user, lalu kirim pesan lewat widget chat.</p>
            </div>
          )}
        </aside>

        <section className={`${thread ? 'flex' : 'hidden md:flex'} min-h-0 flex-col`}>
          {thread ? (
            <>
              <header className="flex items-center gap-2.5 border-b border-line px-3 py-3 sm:px-4">
                <button onClick={() => setActive(null)} className="flex size-8 items-center justify-center rounded-full text-[#6b6b6b] transition hover:bg-[#f2f2f2] md:hidden" aria-label="Kembali">
                  <Icon n="chevron" size={16} className="rotate-90" />
                </button>
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand text-[11px] font-bold text-white">{initials(thread.name)}</span>
                <div className="min-w-0 flex-1">
                  <b className="block truncate text-[12px]">{thread.name}</b>
                  <span className="block truncate text-[10px] text-[#6b6b6b]">{thread.email || 'Pengunjung website'}</span>
                </div>
                <span className="rounded-full bg-[#eafaf0] px-2 py-0.5 text-[9px] font-semibold text-[#0a8a3f]">Aktif</span>
              </header>

              <div ref={box} className="flex-1 space-y-2 overflow-auto bg-[#f8f8f8] p-4">
                <p className="mx-auto w-fit rounded-full bg-white px-3 py-1 text-[9px] text-[#6b6b6b] shadow-sm">Mulai {clock(thread.createdAt)} · {thread.msgs.length} pesan</p>
                {thread.msgs.map((m) => (
                  <div key={m.id} className={`flex ${m.from === 'admin' ? 'justify-end' : ''}`}>
                    <div className={`max-w-[78%] rounded-2xl px-3.5 py-2 text-[12px] leading-relaxed shadow-sm ${m.from === 'admin' ? 'rounded-br-sm bg-brand text-white' : 'rounded-bl-sm bg-white'}`}>
                      {m.text}
                      <span className={`mt-0.5 block text-right text-[9px] ${m.from === 'admin' ? 'text-white/70' : 'text-[#999]'}`}>{clock(m.at)}</span>
                    </div>
                  </div>
                ))}
              </div>

              <form onSubmit={send} className="flex gap-2 border-t border-line p-3">
                <input value={val} onChange={(e) => setVal(e.target.value)} placeholder={`Balas ${thread.name}...`} className="h-10 min-w-0 flex-1 rounded-full border border-line px-4 text-[12px] outline-none focus:border-brand" />
                <button aria-label="Kirim balasan" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand text-white transition hover:bg-brand-dark active:scale-90"><Icon n="send" size={15} /></button>
              </form>
            </>
          ) : (
            <div className="m-auto max-w-[260px] px-6 text-center">
              <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-brand-soft text-brand"><Icon n="inbox" size={26} /></div>
              <p className="mt-3 text-[13px] font-semibold">Pilih percakapan</p>
              <p className="mt-1 text-[11px] leading-relaxed text-[#6b6b6b]">Pesan dari pengunjung website akan muncul di daftar sebelah kiri.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
