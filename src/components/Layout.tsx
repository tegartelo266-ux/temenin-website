import { useEffect, useRef, useState } from 'react'
import { Icon, useApp, Btn } from './ui'
import { useAuth } from '../auth'
import { supportStore, useMySupportThread } from '../supportStore'

const NAV = [
  { label: 'Pilih Talent', to: '/' },
  { label: 'Order', to: '/order' },
  { label: 'Layanan', to: '/layanan' },
  { label: 'Promo', to: '/promo' },
  { label: 'Blog', to: '/blog' },
]

export function Header() {
  const { route, go, toast } = useApp()
  const { user, signOut } = useAuth()
  const [menu, setMenu] = useState(false)
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 8)
    f()
    window.addEventListener('scroll', f)
    return () => window.removeEventListener('scroll', f)
  }, [])
  useEffect(() => setOpen(false), [route])
  return (
    <header className={`sticky top-0 z-30 transition-shadow ${scrolled ? 'bg-white/90 shadow-sm backdrop-blur' : 'bg-transparent'}`}>
      <div className="mx-auto flex h-16 max-w-[1100px] items-center justify-between px-4 sm:h-[72px] sm:px-5">
        <button onClick={() => go('/')} className="text-[22px] font-bold tracking-tight text-brand">Temenin</button>
        <nav className="hidden items-center gap-6 md:flex">
          {(user ? [...NAV, { label: 'Chat', to: '/chat' }] : NAV).map((n) => {
            const active = route === n.to
            return (
              <button key={n.to} onClick={() => go(n.to)} className={`relative px-2 py-2 text-[13px] transition-colors hover:text-brand ${active ? 'font-semibold text-brand' : 'font-medium text-ink'}`}>
                {n.label}
                <span className={`absolute inset-x-0 -bottom-0.5 h-[2px] origin-left bg-brand transition-transform duration-300 ${active ? 'scale-x-100' : 'scale-x-0'}`} />
              </button>
            )
          })}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <div className="relative">
              <button onClick={() => setMenu(!menu)} className="flex h-[30px] items-center gap-2 rounded-full border border-[#ffa1bb] bg-white pl-1 pr-3 text-[12px] font-semibold text-brand transition hover:bg-brand-soft">
                <span className="flex size-6 items-center justify-center rounded-full bg-brand text-[11px] text-white">{user.name[0].toUpperCase()}</span>{user.name.split(' ')[0]}<Icon n="chevron" size={11} />
              </button>
              {menu && <div className="absolute right-0 top-9 w-44 animate-pop overflow-hidden rounded-xl border border-line bg-white py-1 shadow-xl">
                <p className="truncate px-3 py-2 text-[11px] text-[#6b6b6b]">{user.email}</p>
                <button onClick={() => { setMenu(false); go('/chat') }} className="block w-full px-3 py-2 text-left text-[12px] hover:bg-brand-soft">Chat saya</button>
                <button onClick={async () => { setMenu(false); await signOut(); toast('Kamu sudah keluar'); go('/') }} className="block w-full px-3 py-2 text-left text-[12px] font-semibold text-brand hover:bg-brand-soft">Keluar</button>
              </div>}
            </div>
          ) : (
            <Btn variant="outline" className="h-[26px] px-4 border-[#ffa1bb]" onClick={() => go('/masuk')}>Masuk</Btn>
          )}
          <Btn className="h-[26px] px-5" onClick={() => go(user ? '/order' : '/daftar')}>{user ? 'Order' : 'Daftar'}</Btn>
        </div>
        <button className="md:hidden" onClick={() => setOpen(!open)} aria-label="Menu"><Icon n={open ? 'close' : 'menu'} size={24} /></button>
      </div>
      {open && (
        <div className="max-h-[calc(100dvh-64px)] animate-fade overflow-auto border-t border-line bg-white px-4 py-3 md:hidden">
          {NAV.map((n) => (
            <button key={n.to} onClick={() => go(n.to)} className={`block w-full py-3 text-left text-sm ${route === n.to ? 'font-semibold text-brand' : ''}`}>{n.label}</button>
          ))}
          {user && <button onClick={() => go('/chat')} className={`block w-full py-3 text-left text-sm ${route === '/chat' ? 'font-semibold text-brand' : ''}`}>Chat</button>}
          {user ? <Btn variant="outline" className="mt-2 h-10 w-full" onClick={async () => { await signOut(); go('/') }}>Keluar ({user.name.split(' ')[0]})</Btn> : <div className="mt-2 grid grid-cols-2 gap-2"><Btn variant="outline" className="h-10" onClick={() => go('/masuk')}>Masuk</Btn><Btn className="h-10" onClick={() => go('/daftar')}>Daftar</Btn></div>}
        </div>
      )}
    </header>
  )
}

export function Footer() {
  const { go, toast } = useApp()
  const [email, setEmail] = useState('')
  const col = (title: string, items: [string, string][]) => (
    <div>
      <h4 className="mb-3 text-[13px] font-bold text-ink">{title}</h4>
      <ul className="space-y-2">
        {items.map(([l, to]) => (
          <li key={l}><button onClick={() => (to.startsWith('/') ? go(to) : toast(`${l}: segera hadir`))} className="text-[12px] text-[#6b6b6b] transition hover:text-brand">{l}</button></li>
        ))}
      </ul>
    </div>
  )
  return (
    <footer className="mt-12 border-t border-line bg-white sm:mt-20">
      <div className="mx-auto grid max-w-[1100px] grid-cols-2 gap-x-6 gap-y-8 px-4 py-10 sm:px-5 md:grid-cols-[1.4fr_1fr_1fr_1fr_1.4fr] md:gap-10 md:py-12">
        <div className="col-span-2 md:col-span-1">
          <button onClick={() => go('/')} className="text-[20px] font-bold text-brand">Temenin</button>
          <p className="mt-3 max-w-[200px] text-[12px] font-medium leading-relaxed text-ink">Empowering Your Projects, Enhancing Your Success, Every Step of the Way.</p>
          <div className="mt-5 flex gap-3">
            {[['facebook', 'Facebook'], ['linkedin', 'LinkedIn'], ['instagram', 'Instagram'], ['twitter', 'Twitter']].map(([i, l]) => (
              <button key={i} aria-label={l} onClick={() => toast(`Membuka ${l} Temenin`)} className="flex size-8 items-center justify-center rounded-md transition hover:-translate-y-0.5 hover:bg-brand-soft">
                <img src={`/assets/${i}.svg`} alt="" className="size-[18px]" />
              </button>
            ))}
          </div>
        </div>
        {col('Home', [['Beranda', '/'], ['Pilih talent', '/'], ['Order', '/order'], ['Layanan', '/layanan'], ['Blog', '/blog']])}
        {col('Customer Service', [['Mobile App', 'x'], ['Desktop App', 'x'], ['How To Use', '/layanan']])}
        {col('All Pages', [['Home', '/'], ['Admin', '/admin'], ['Talent', '/talent'], ['Blogs', '/blog'], ['Blog Open', '/blog'], ['Contact', 'x'], ['Privacy Policy', 'x'], ['404', 'x']])}
        <div className="col-span-2 md:col-span-1">
          <h4 className="mb-3 text-[13px] font-bold text-ink">Stay Connected</h4>
          <p className="mb-3 text-[12px] text-[#6b6b6b]">Subscribe untuk info talent baru</p>
          <form className="flex items-center rounded-md border border-line p-1" onSubmit={(e) => { e.preventDefault(); if (!/\S+@\S+\.\S+/.test(email)) return toast('Masukkan email yang valid'); toast('Terima kasih, kamu sudah berlangganan!'); setEmail('') }}>
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter email address" className="min-w-0 flex-1 bg-transparent px-2 text-[12px] outline-none placeholder:text-[#bcbcbc]" />
            <button aria-label="Kirim" className="flex size-7 items-center justify-center rounded bg-brand text-white transition hover:bg-brand-dark"><Icon n="arrow" size={14} /></button>
          </form>
        </div>
      </div>
      <p className="border-t border-line py-4 text-center text-[11px] text-[#6b6b6b]">© 2025 Temenin. Semua hak dilindungi.</p>
    </footer>
  )
}

export function ChatFab() {
  const { go, route } = useApp()
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const { thread, loading } = useMySupportThread()
  const msgs = thread?.msgs ?? []
  const unread = thread ? supportStore.unreadForUser(thread) : 0
  const [val, setVal] = useState('')
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }) }, [msgs.length, open])
  useEffect(() => { if (open && thread) void supportStore.markUserRead(thread.id) }, [open, thread?.msgs.length])
  // Di halaman chat, widget admin menutupi tombol kirim di layar HP.
  if (route === '/chat') return null
  const send = async (text: string) => {
    if (!user) return
    const body = text.trim()
    if (!body) return
    try {
      await supportStore.sendUser(user, body)
      setVal('')
    } catch {
      /* diamkan; user bisa coba lagi */
    }
  }
  const waiting = msgs.length > 0 && msgs[msgs.length - 1].from === 'user'
  return (
    <>
      {open && (
        <div className="fixed bottom-24 right-4 z-40 flex h-[420px] max-h-[calc(100dvh-130px)] w-[calc(100vw-32px)] max-w-[330px] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl animate-pop sm:right-8 sm:w-[calc(100vw-40px)]">
          <div className="flex items-center justify-between bg-brand px-4 py-3 text-white">
            <div><p className="text-[13px] font-bold">Admin Temenin</p><p className="text-[11px] opacity-80">Admin akan membalas di sini</p></div>
            <button onClick={() => setOpen(false)} aria-label="Tutup chat"><Icon n="close" size={18} /></button>
          </div>

          {!user ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 bg-[#f8f8f8] p-5 text-center">
              <div className="flex size-12 items-center justify-center rounded-full bg-brand-soft text-brand"><Icon n="chat" size={22} /></div>
              <p className="text-[12px] font-semibold">Masuk untuk chat dengan admin</p>
              <p className="text-[11px] leading-relaxed text-[#6b6b6b]">Keluhan dan pertanyaanmu akan langsung diterima admin.</p>
              <button onClick={() => { setOpen(false); go(`/masuk?next=${encodeURIComponent(route)}`) }} className="h-9 rounded-full bg-brand px-5 text-[11px] font-semibold text-white">Masuk</button>
            </div>
          ) : (
            <>
              <div className="flex-1 space-y-2 overflow-auto bg-[#f8f8f8] p-3">
                {loading && !msgs.length && <p className="text-center text-[10px] text-[#999]">Memuat...</p>}
                {!loading && msgs.length === 0 && (
                  <div className="flex">
                    <p className="max-w-[80%] rounded-2xl bg-white px-3 py-2 text-[12px] leading-relaxed shadow-sm">Halo! Aku admin Temenin. Mau dibantu cari talent atau cara order?</p>
                  </div>
                )}
                {msgs.map((m) => (
                  <div key={m.id} className={`flex animate-slide-up ${m.from === 'user' ? 'justify-end' : ''}`}>
                    <p className={`max-w-[80%] rounded-2xl px-3 py-2 text-[12px] leading-relaxed ${m.from === 'user' ? 'bg-brand text-white' : 'bg-white shadow-sm'}`}>{m.text}</p>
                  </div>
                ))}
                {waiting && <p className="w-fit rounded-2xl bg-white px-3 py-2 text-[11px] text-[#999] shadow-sm">Pesanmu sudah diterima admin.</p>}
                <div ref={end} />
              </div>
              <div className="flex flex-wrap gap-1.5 border-t border-line bg-white px-3 pt-2">
                {['Cara order', 'Harga paket'].map((q) => <button key={q} onClick={() => void send(q)} className="rounded-full border border-brand-line bg-brand-soft px-2.5 py-1 text-[11px] font-medium text-brand transition hover:bg-brand-line">{q}</button>)}
                <button onClick={() => { setOpen(false); go('/order') }} className="rounded-full border border-brand-line bg-brand-soft px-2.5 py-1 text-[11px] font-medium text-brand transition hover:bg-brand-line">Ke halaman order</button>
              </div>
              <form className="flex gap-2 bg-white p-3" onSubmit={(e) => { e.preventDefault(); void send(val) }}>
                <input value={val} onChange={(e) => setVal(e.target.value)} placeholder="Tulis pesan..." className="h-9 min-w-0 flex-1 rounded-full border border-line px-3 text-[12px] outline-none focus:border-brand" />
                <button aria-label="Kirim" className="flex size-9 items-center justify-center rounded-full bg-brand text-white transition active:scale-90"><Icon n="send" size={15} /></button>
              </form>
            </>
          )}
        </div>
      )}
      <button onClick={() => setOpen(!open)} aria-label="Chat admin" className="fixed bottom-5 right-4 z-40 flex size-[52px] items-center justify-center rounded-full bg-brand text-white shadow-[0_8px_24px_rgba(194,0,63,.4)] transition hover:scale-110 active:scale-95 sm:bottom-6 sm:right-8 relative">
        <Icon n={open ? 'close' : 'chat'} size={22} />
        {!open && unread > 0 && <span className="absolute -right-0.5 -top-0.5 flex size-5 items-center justify-center rounded-full bg-[#00c954] text-[9px] font-bold text-white ring-2 ring-white">{unread > 9 ? '9+' : unread}</span>}
      </button>
    </>
  )
}
