import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AppCtx } from './components/ui'
import { AuthCtx, session, type User } from './store'
import Auth from './pages/Auth'
import Pay from './pages/Pay'
import Chat from './pages/Chat'
import { Header, Footer, ChatFab } from './components/Layout'
import { TalentModal } from './components/TalentModal'
import Home from './pages/Home'
import Order from './pages/Order'
import Admin from './pages/Admin'
import { Layanan, Promo, Blog } from './pages/Info'

const parse = () => {
  const h = window.location.hash.replace(/^#/, '') || '/'
  const [path, qs] = h.split('?')
  return { path, params: new URLSearchParams(qs || '') }
}

const PROTECTED = ['/order', '/bayar', '/chat']
const needsLogin = (to: string) => PROTECTED.some((p) => to === p || to.startsWith(p + '?'))

export default function App() {
  const [user, setUserState] = useState<User | null>(session.get)
  const userRef = useRef(user)
  // Perbarui ref langsung agar go() setelah login tidak membaca user lama.
  const setUser = useCallback((u: User | null) => { userRef.current = u; setUserState(u) }, [])
  const [loc, setLoc] = useState(parse)
  const [leaving, setLeaving] = useState(false)
  const [talentId, setTalentId] = useState<string | null>(null)
  const [msg, setMsg] = useState<{ t: string; k: number } | null>(null)
  const timer = useRef<number>(0)

  useEffect(() => {
    const f = () => { setLoc(parse()); setLeaving(false); window.scrollTo({ top: 0 }) }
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
    if (!userRef.current && needsLogin(to)) { to = `/masuk?next=${encodeURIComponent(to)}`; toast('Masuk dulu untuk melanjutkan order') }
    if (to === window.location.hash.replace(/^#/, '')) return window.scrollTo({ top: 0, behavior: 'smooth' })
    setLeaving(true)
    setTimeout(() => { window.location.hash = to }, 180)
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

  const isAdmin = loc.path === '/admin'

  return (
    <AuthCtx.Provider value={{ user, setUser }}>
    <AppCtx.Provider value={ctx}>
      {isAdmin ? (
        <Admin />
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
    </AuthCtx.Provider>
  )
}
