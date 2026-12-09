import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AppCtx } from './components/ui'
import { AuthProvider, useAuth } from './auth'
import Auth from './pages/Auth'
import Pay from './pages/Pay'
import Chat from './pages/Chat'
import { Header, Footer, ChatFab } from './components/Layout'
import { TalentModal } from './components/TalentModal'
import Home from './pages/Home'
import Order from './pages/Order'
import Admin from './pages/Admin'
import TalentPortal from './pages/TalentPortal'
import { Layanan, Promo, Blog } from './pages/Info'

const parse = () => {
  const h = window.location.hash.replace(/^#/, '') || '/'
  const [path, qs] = h.split('?')
  return { path, params: new URLSearchParams(qs || '') }
}

const PROTECTED = ['/order', '/bayar', '/chat']
const needsLogin = (to: string) => PROTECTED.some((p) => to === p || to.startsWith(p + '?'))

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  )
}

function AppShell() {
  const { user, loading } = useAuth()
  const userRef = useRef(user)
  useEffect(() => {
    userRef.current = user
  }, [user])

  // Setelah login Google (redirect kembali ke "/"), arahkan admin ke dashboard.
  useEffect(() => {
    if (!user) return
    const raw = localStorage.getItem('tmn_oauth_next')
    if (!raw) return
    localStorage.removeItem('tmn_oauth_next')
    try {
      const parsed = JSON.parse(raw) as { next?: string; at?: number }
      if (!parsed.next || !parsed.at || Date.now() - parsed.at > 10 * 60 * 1000) return
      const home = parsed.next === '/' || parsed.next === ''
      const target = home
        ? user.role === 'admin'
          ? '/admin'
          : user.role === 'talent'
            ? '/talent'
            : '/'
        : parsed.next
      if (window.location.hash.replace(/^#/, '') !== target) window.location.hash = target
    } catch {
      /* abaikan */
    }
  }, [user])

  const [loc, setLoc] = useState(parse)
  const [leaving, setLeaving] = useState(false)
  const [talentId, setTalentId] = useState<string | null>(null)
  const [msg, setMsg] = useState<{ t: string; k: number } | null>(null)
  const timer = useRef<number>(0)

  useEffect(() => {
    const f = () => {
      setLoc(parse())
      setLeaving(false)
      window.scrollTo({ top: 0 })
    }
    window.addEventListener('hashchange', f)
    return () => window.removeEventListener('hashchange', f)
  }, [])

  const toast = useCallback((t: string) => {
    setMsg({ t, k: Date.now() })
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setMsg(null), 2400)
  }, [])

  const go = useCallback((to: string) => {
    setTalentId(null)
    if (!userRef.current && needsLogin(to)) {
      to = `/masuk?next=${encodeURIComponent(to)}`
      toast('Masuk dulu untuk melanjutkan order')
    }
    if (to === window.location.hash.replace(/^#/, '')) return window.scrollTo({ top: 0, behavior: 'smooth' })
    setLeaving(true)
    setTimeout(() => {
      window.location.hash = to
    }, 180)
  }, [])

  const ctx = useMemo(() => ({ go, toast, openTalent: setTalentId, route: loc.path }), [go, toast, loc.path])

  const page = (() => {
    if (!user && needsLogin(loc.path)) return <Auth mode="login" params={new URLSearchParams({ next: loc.path + (loc.params.toString() ? '?' + loc.params : '') })} />
    switch (loc.path) {
      case '/masuk': return <Auth mode="login" params={loc.params} />
      case '/daftar': return <Auth mode="register" params={loc.params} />
      case '/bayar': return <Pay key={loc.params.toString()} params={loc.params} />
      case '/chat': return <Chat key={loc.params.toString()} params={loc.params} />
      case '/order': return <Order key={loc.params.toString()} params={loc.params} />
      case '/layanan': return <Layanan />
      case '/promo': return <Promo />
      case '/blog': return <Blog />
      default: return <Home />
    }
  })()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f5f5]">
        <p className="text-[12px] text-[#6b6b6b]">Memuat...</p>
      </div>
    )
  }

  const isAdminRoute = loc.path === '/admin'
  const isTalentRoute = loc.path === '/talent'

  return (
    <AppCtx.Provider value={ctx}>
      {isAdminRoute ? (
        !user ? (
          <Auth mode="login" params={new URLSearchParams({ next: '/admin' })} />
        ) : user.role !== 'admin' ? (
          <div className="flex min-h-screen flex-col items-center justify-center bg-[#f5f5f5] px-6 text-center">
            <p className="text-[10px] font-bold uppercase tracking-wider text-brand">Admin</p>
            <h1 className="mt-2 text-[22px] font-bold">Akses khusus admin</h1>
            <p className="mt-2 max-w-[380px] text-[12px] leading-relaxed text-[#6b6b6b]">
              Akun <b className="text-ink">{user.email}</b> belum memiliki role admin. Minta admin menambahkan role di database.
            </p>
            <button onClick={() => go('/')} className="mt-5 h-10 rounded-full bg-brand px-6 text-[12px] font-semibold text-white transition hover:bg-brand-dark">Kembali ke website</button>
          </div>
        ) : (
          <Admin />
        )
      ) : isTalentRoute ? (
        !user ? (
          <Auth mode="login" params={new URLSearchParams({ next: '/talent' })} />
        ) : user.role !== 'talent' ? (
          <div className="flex min-h-screen flex-col items-center justify-center bg-[#f5f5f5] px-6 text-center">
            <p className="text-[10px] font-bold uppercase tracking-wider text-brand">Talent</p>
            <h1 className="mt-2 text-[22px] font-bold">Akses khusus talent</h1>
            <p className="mt-2 max-w-[380px] text-[12px] leading-relaxed text-[#6b6b6b]">
              Akun <b className="text-ink">{user.email}</b> bukan akun talent. Hubungi admin jika kamu talent Temenin.
            </p>
            <button onClick={() => go('/')} className="mt-5 h-10 rounded-full bg-brand px-6 text-[12px] font-semibold text-white transition hover:bg-brand-dark">Kembali ke website</button>
          </div>
        ) : (
          <TalentPortal />
        )
      ) : (
        <>
          <Header />
          <main key={loc.path} className={`min-h-[60vh] ${leaving ? 'page-out' : 'page-in'}`}>{page}</main>
          <Footer />
          <ChatFab />
          {talentId && <TalentModal id={talentId} onClose={() => setTalentId(null)} />}
        </>
      )}
      {msg && <div key={msg.k} className="fixed bottom-24 left-1/2 z-[60] w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 animate-toast rounded-full bg-ink px-5 py-2.5 text-center text-[12px] font-medium text-white shadow-xl sm:bottom-6">{msg.t}</div>}
    </AppCtx.Provider>
  )
}
