import { useState } from 'react'
import { supportStore, useSupportThreads } from '../supportStore'
import { useTalents } from '../talentStore'
import { Icon, useApp } from '../components/ui'
import TalentManager from '../components/admin/TalentManager'
import OrderManager from '../components/admin/OrderManager'
import SupportInbox from '../components/admin/SupportInbox'

type Tab = 'overview' | 'talents' | 'orders' | 'support'

const NAV = [
  { id: 'overview', label: 'Ringkasan', short: 'Ringkasan', icon: 'grid' },
  { id: 'talents', label: 'Talent', short: 'Talent', icon: 'users' },
  { id: 'orders', label: 'Pesanan', short: 'Pesanan', icon: 'receipt' },
  { id: 'support', label: 'Chat keluhan', short: 'Chat', icon: 'inbox' },
] as const

const initials = (name: string) => name.split(' ').map((s) => s[0]).join('').slice(0, 2).toUpperCase()

function Stat({ label, value, icon, tone }: { label: string; value: number; icon: 'users' | 'check' | 'close' | 'inbox'; tone: string }) {
  return (
    <div className="rounded-xl border border-line bg-white p-4">
      <div className={`flex size-8 items-center justify-center rounded-lg ${tone}`}><Icon n={icon} size={15} /></div>
      <p className="mt-3 text-[22px] font-bold leading-none">{value}</p>
      <p className="mt-1 text-[10px] text-[#6b6b6b]">{label}</p>
    </div>
  )
}

export default function Admin() {
  const { go } = useApp()
  const [tab, setTab] = useState<Tab>('overview')
  const [focus, setFocus] = useState<string | null>(null)
  const talents = useTalents()
  const threads = useSupportThreads()
  const online = talents.filter((t) => t.online).length
  const unread = threads.reduce((n, t) => n + supportStore.unreadForAdmin(t), 0)
  const recent = [...threads].sort((a, b) => b.updatedAt - a.updatedAt)

  return (
    <div className="min-h-screen bg-[#f4f5f7]">
      <header className="sticky top-0 z-30 border-b border-line bg-white">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <button onClick={() => go('/')} className="text-[20px] font-bold tracking-tight text-brand">Temenin</button>
            <span className="rounded-full bg-brand px-2 py-0.5 text-[9px] font-bold tracking-wider text-white">ADMIN</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden text-[10px] text-[#6b6b6b] sm:block">Prototipe · data di browser ini</span>
            <button onClick={() => go('/')} className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-3 text-[11px] font-semibold text-[#4a4a4a] transition hover:bg-[#f8f8f8]"><Icon n="home" size={13} />Lihat website</button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1200px] px-4 py-5 sm:px-6 lg:flex lg:gap-6">
        <nav className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:mb-0 lg:flex lg:w-[200px] lg:shrink-0 lg:flex-col">
          {NAV.map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-lg px-2 text-[11px] font-semibold transition lg:w-full lg:justify-start lg:gap-2 lg:px-3 lg:text-[12px] ${tab === item.id ? 'bg-brand text-white shadow-sm' : 'border border-line bg-white text-[#4a4a4a] hover:bg-[#f8f8f8] lg:border-transparent lg:bg-transparent lg:hover:bg-white'}`}
            >
              <Icon n={item.icon} size={15} />
              <span className="lg:hidden">{item.short}</span>
              <span className="hidden lg:inline">{item.label}</span>
              {item.id === 'support' && unread > 0 && (
                <span className={`ml-0.5 flex size-5 items-center justify-center rounded-full text-[9px] font-bold lg:ml-auto ${tab === item.id ? 'bg-white text-brand' : 'bg-brand text-white'}`}>{unread > 9 ? '9+' : unread}</span>
              )}
            </button>
          ))}
        </nav>

        <main className="min-w-0 flex-1">
          {tab === 'overview' && (
            <div className="space-y-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-brand">Admin</p>
                <h1 className="mt-1 text-[22px] font-bold">Dashboard</h1>
                <p className="text-[11px] text-[#6b6b6b]">Kelola talent dan balas keluhan pengunjung.</p>
              </div>

              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <Stat label="Total talent" value={talents.length} icon="users" tone="bg-brand-soft text-brand" />
                <Stat label="Online" value={online} icon="check" tone="bg-[#eafaf0] text-[#0a8a3f]" />
                <Stat label="Offline" value={talents.length - online} icon="close" tone="bg-[#f2f2f2] text-[#6b6b6b]" />
                <Stat label="Chat belum dibaca" value={unread} icon="inbox" tone="bg-[#fff4e5] text-[#b26a00]" />
              </div>

              <div className="grid gap-3 lg:grid-cols-2">
                <section className="rounded-xl border border-line bg-white p-4">
                  <h2 className="text-[13px] font-bold">Aksi cepat</h2>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    <button onClick={() => setTab('talents')} className="flex items-center gap-3 rounded-lg border border-line p-3 text-left transition hover:border-[#ff7597] hover:bg-brand-soft">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand"><Icon n="plus" size={16} /></span>
                      <span className="min-w-0"><b className="block text-[12px]">Tambah talent</b><span className="block text-[10px] text-[#6b6b6b]">Atur status & paket</span></span>
                    </button>
                    <button onClick={() => { setFocus(null); setTab('support') }} className="flex items-center gap-3 rounded-lg border border-line p-3 text-left transition hover:border-[#ff7597] hover:bg-brand-soft">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand"><Icon n="inbox" size={16} /></span>
                      <span className="min-w-0"><b className="block text-[12px]">Balas chat</b><span className="block text-[10px] text-[#6b6b6b]">{unread ? `${unread} pesan baru` : 'Tidak ada pesan baru'}</span></span>
                    </button>
                  </div>
                </section>

                <section className="rounded-xl border border-line bg-white p-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-[13px] font-bold">Chat terbaru</h2>
                    <button onClick={() => { setFocus(null); setTab('support') }} className="text-[10px] font-semibold text-brand">Lihat semua</button>
                  </div>
                  {recent.length ? (
                    <div className="mt-1">
                      {recent.slice(0, 3).map((t) => {
                        const u = supportStore.unreadForAdmin(t)
                        const last = t.msgs[t.msgs.length - 1]
                        return (
                          <button key={t.id} onClick={() => { setFocus(t.id); setTab('support') }} className="flex w-full items-center gap-2.5 border-t border-line py-2.5 text-left first:border-0">
                            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand text-[10px] font-bold text-white">{initials(t.name)}</span>
                            <span className="min-w-0 flex-1">
                              <b className="block truncate text-[11px]">{t.name}</b>
                              <span className="block truncate text-[10px] text-[#6b6b6b]">{last?.text}</span>
                            </span>
                            {u > 0 && <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-brand text-[9px] font-bold text-white">{u}</span>}
                          </button>
                        )
                      })}
                    </div>
                  ) : (
                    <p className="mt-4 rounded-lg bg-[#f8f8f8] px-3 py-6 text-center text-[11px] text-[#6b6b6b]">Belum ada chat masuk.</p>
                  )}
                </section>
              </div>

              <p className="rounded-xl border border-dashed border-[#ffd5e2] bg-brand-soft/60 px-4 py-3 text-[11px] leading-relaxed text-[#6b3b47]">
                Catatan prototipe: data tersimpan di <b>localStorage</b> browser ini. Buka website di tab lain, kirim pesan lewat widget chat, lalu balas dari sini untuk mencoba alur CS.
              </p>
            </div>
          )}

          {tab === 'talents' && <TalentManager />}
          {tab === 'orders' && <OrderManager />}
          {tab === 'support' && <SupportInbox initialActive={focus} />}
        </main>
      </div>
    </div>
  )
}
