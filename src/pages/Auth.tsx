import { useEffect, useRef, useState } from 'react'
import { users, session, useAuth } from '../store'
import { Icon, useApp } from '../components/ui'

const input = 'h-11 w-full rounded-lg border border-line bg-white px-3.5 text-[13px] font-medium outline-none transition placeholder:text-[#bcbcbc] focus:border-brand focus:ring-2 focus:ring-brand/10'

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined

type Gsi = {
  accounts: {
    id: {
      initialize: (o: Record<string, unknown>) => void
      renderButton: (el: HTMLElement, o: Record<string, unknown>) => void
    }
  }
}
const gsi = () => (window as unknown as { google?: Gsi }).google

function decodeJwt(token: string): Record<string, unknown> {
  const part = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
  const bytes = Uint8Array.from(atob(part), (c) => c.charCodeAt(0))
  return JSON.parse(new TextDecoder().decode(bytes)) as Record<string, unknown>
}

export default function Auth({ mode, params }: { mode: 'login' | 'register'; params: URLSearchParams }) {
  const { go, toast } = useApp()
  const { setUser } = useAuth()
  const next = params.get('next') || '/'
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const reg = mode === 'register'
  const q = next !== '/' ? `?next=${encodeURIComponent(next)}` : ''
  const googleRef = useRef<HTMLDivElement>(null)

  const onGoogle = (res: { credential?: string }) => {
    setError('')
    if (!res.credential) return
    try {
      const p = decodeJwt(res.credential) as { aud?: string; email?: string; email_verified?: boolean | string; name?: string }
      // Token diterima langsung dari Google; cocokkan audience dan status email.
      if (CLIENT_ID && p.aud !== CLIENT_ID) throw new Error('audience')
      if (!p.email || p.email_verified === false) throw new Error('email')
      const u = users.google(p.email, p.name || p.email.split('@')[0])
      session.set(u); setUser(u)
      toast(`Halo, ${u.name}!`)
      go(next)
    } catch {
      setError('Gagal masuk dengan Google. Coba lagi.')
    }
  }

  useEffect(() => {
    if (!CLIENT_ID) return
    const el = googleRef.current
    if (!el) return
    let cancelled = false
    const render = () => {
      const g = gsi()
      if (!g || cancelled) return
      const width = Math.min(360, Math.max(200, Math.floor(el.clientWidth)))
      g.accounts.id.initialize({ client_id: CLIENT_ID, callback: onGoogle, ux_mode: 'popup' })
      el.replaceChildren()
      g.accounts.id.renderButton(el, { type: 'standard', theme: 'outline', size: 'large', text: 'continue_with', shape: 'pill', logo_alignment: 'center', width })
    }
    const existing = document.getElementById('gsi-client') as HTMLScriptElement | null
    if (gsi()) render()
    else if (existing) existing.addEventListener('load', render)
    else {
      const s = document.createElement('script')
      s.id = 'gsi-client'
      s.src = 'https://accounts.google.com/gsi/client'
      s.async = true
      s.defer = true
      s.addEventListener('load', render)
      document.head.appendChild(s)
    }
    let timer = 0
    const onResize = () => { window.clearTimeout(timer); timer = window.setTimeout(render, 200) }
    window.addEventListener('resize', onResize)
    return () => { cancelled = true; window.clearTimeout(timer); window.removeEventListener('resize', onResize) }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (reg && name.trim().length < 2) return setError('Isi nama kamu.')
    if (!/\S+@\S+\.\S+/.test(email)) return setError('Email tidak valid.')
    if (pw.length < 6) return setError('Kata sandi minimal 6 karakter.')
    setBusy(true)
    setTimeout(() => {
      const r = reg ? users.register(name.trim(), email, pw) : users.login(email, pw)
      setBusy(false)
      if (typeof r === 'string') return setError(r)
      if (!r) return setError('Email atau kata sandi salah.')
      session.set(r); setUser(r)
      toast(reg ? `Akun dibuat. Selamat datang, ${r.name}!` : `Halo lagi, ${r.name}!`)
      go(next)
    }, 600)
  }

  return (
    <div className="mx-auto my-5 grid w-[calc(100%-2rem)] max-w-[900px] gap-0 overflow-hidden rounded-2xl border border-line bg-white shadow-[0_0_36px_rgba(211,209,216,.3)] sm:my-6 sm:w-[calc(100%-2.5rem)] md:grid-cols-2">
      <div className="relative hidden min-h-[480px] md:block">
        <img src="/assets/talent-d1fe4.jpg" alt="" className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#c2003f]/90 via-[#c2003f]/30 to-transparent" />
        <div className="absolute bottom-8 left-8 right-8 text-white">
          <p className="text-[24px] font-bold leading-tight">Cari temen ngobrol,<br />kapan aja.</p>
          <p className="mt-2 text-[12px] opacity-90">Chat, telepon, dan video call dengan talent pilihanmu.</p>
        </div>
      </div>
      <form onSubmit={submit} className="stagger p-5 sm:p-10">
        <h1 className="text-[24px] font-bold tracking-tight">{reg ? 'Buat akun' : 'Masuk'}</h1>
        <p className="mt-1 text-[12px] text-[#6b6b6b]">{next.startsWith('/order') || next.startsWith('/chat') ? 'Masuk dulu untuk lanjut memesan talent.' : reg ? 'Daftar gratis dan mulai ngobrol.' : 'Selamat datang kembali.'}</p>
        {CLIENT_ID && (
          <>
            <div ref={googleRef} className="mt-5 flex min-h-[40px] justify-center" />
            <div className="my-4 flex items-center gap-3">
              <span className="h-px flex-1 bg-line" />
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#999]">atau</span>
              <span className="h-px flex-1 bg-line" />
            </div>
          </>
        )}
        <div className="mt-6 space-y-4">
          {reg && <div><label className="mb-1.5 block text-[12px] font-semibold text-brand">Nama</label><input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama lengkap" className={input} autoComplete="name" /></div>}
          <div><label className="mb-1.5 block text-[12px] font-semibold text-brand">Email</label><input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="kamu@email.com" className={input} autoComplete="email" /></div>
          <div><label className="mb-1.5 block text-[12px] font-semibold text-brand">Kata sandi</label>
            <div className="relative"><input value={pw} onChange={(e) => setPw(e.target.value)} type={show ? 'text' : 'password'} placeholder="Minimal 6 karakter" className={`${input} pr-16`} autoComplete={reg ? 'new-password' : 'current-password'} />
              <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-3 text-[11px] font-semibold text-[#6b6b6b] hover:text-brand">{show ? 'Sembunyi' : 'Lihat'}</button></div></div>
        </div>
        {error && <p className="mt-3 animate-fade rounded-md bg-brand-soft px-3 py-2 text-[12px] font-medium text-brand">{error}</p>}
        <button disabled={busy} className="mt-6 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand text-[13px] font-semibold text-white transition hover:bg-brand-dark active:scale-[.98] disabled:opacity-70">
          {busy ? 'Memproses...' : reg ? 'Daftar' : 'Masuk'}{!busy && <Icon n="arrow" size={15} />}
        </button>
        <p className="mt-5 text-center text-[12px] text-[#6b6b6b]">
          {reg ? 'Sudah punya akun?' : 'Belum punya akun?'}{' '}
          <button type="button" onClick={() => go(`${reg ? '/masuk' : '/daftar'}${q}`)} className="font-semibold text-brand underline">{reg ? 'Masuk' : 'Daftar'}</button>
        </p>
        <button type="button" onClick={() => go('/')} className="mx-auto mt-3 block text-[11px] text-[#6b6b6b] hover:text-brand">Lanjut tanpa akun, lihat talent dulu</button>
      </form>
    </div>
  )
}
