import { useEffect, useRef, useState } from 'react'
import { users, session, useAuth } from '../store'
import { Icon, Modal, useApp } from '../components/ui'

const GOOGLE_DEMO = [
  { name: 'Budi Santoso', email: 'budi.santoso@gmail.com', color: '#1a73e8' },
  { name: 'Sinta Maharani', email: 'sinta.maharani@gmail.com', color: '#c2003f' },
  { name: 'Rizky Pratama', email: 'rizky.pratama@gmail.com', color: '#00a86b' },
]

function GoogleG({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden>
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.3 30.2 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.8 6.1C12.3 13.2 17.7 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.1 24.6c0-1.6-.1-3.1-.4-4.6H24v9.1h12.4c-.5 2.9-2.1 5.3-4.5 6.9l7 5.4c4.1-3.8 6.5-9.4 6.5-16.8z" />
      <path fill="#FBBC05" d="M10.4 28.7c-.5-1.4-.8-2.9-.8-4.7s.3-3.3.8-4.7l-7.8-6.1C.9 16.5 0 20.1 0 24s.9 7.5 2.6 10.8l7.8-6.1z" />
      <path fill="#34A853" d="M24 48c6.2 0 11.4-2 15.2-5.5l-7-5.4c-2 1.3-4.5 2.1-8.2 2.1-6.3 0-11.7-3.7-13.6-9.8l-7.8 6.1C6.5 42.6 14.6 48 24 48z" />
    </svg>
  )
}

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
  const [googleOpen, setGoogleOpen] = useState(false)
  const [other, setOther] = useState(false)
  const [gName, setGName] = useState('')
  const [gEmail, setGEmail] = useState('')
  const [gError, setGError] = useState('')
  const reg = mode === 'register'
  const q = next !== '/' ? `?next=${encodeURIComponent(next)}` : ''
  const googleRef = useRef<HTMLDivElement>(null)

  const loginGoogle = (name: string, email: string) => {
    const u = users.google(email, name)
    session.set(u); setUser(u)
    toast(`Halo, ${u.name}!`)
    setGoogleOpen(false)
    go(next)
  }

  const onGoogle = (res: { credential?: string }) => {
    setError('')
    if (!res.credential) return
    try {
      const p = decodeJwt(res.credential) as { aud?: string; email?: string; email_verified?: boolean | string; name?: string }
      // Token diterima langsung dari Google; cocokkan audience dan status email.
      if (CLIENT_ID && p.aud !== CLIENT_ID) throw new Error('audience')
      if (!p.email || p.email_verified === false) throw new Error('email')
      loginGoogle(p.name || p.email.split('@')[0], p.email)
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
    <>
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
        <div className="mt-5">
          {CLIENT_ID ? (
            <div ref={googleRef} className="flex min-h-[40px] justify-center" />
          ) : (
            <button type="button" onClick={() => { setGError(''); setOther(false); setGoogleOpen(true) }} className="flex h-11 w-full items-center justify-center gap-3 rounded-full border border-line bg-white text-[13px] font-semibold text-[#3c4043] transition hover:bg-[#f8f8f8] active:scale-[.99]">
              <GoogleG /> Lanjutkan dengan Google
            </button>
          )}
        </div>
        <div className="my-4 flex items-center gap-3">
          <span className="h-px flex-1 bg-line" />
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#999]">atau</span>
          <span className="h-px flex-1 bg-line" />
        </div>
        <div className="mt-4 space-y-4">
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
    {googleOpen && (
      <Modal onClose={() => setGoogleOpen(false)}>
        <div className="p-5 sm:p-6">
          <div className="flex items-center gap-2.5 pr-8">
            <GoogleG size={22} />
            <h2 className="text-[17px] font-semibold text-[#202124]">Pilih akun</h2>
          </div>
          <p className="mt-1 text-[12px] text-[#5f6368]">untuk melanjutkan ke <b className="text-ink">Temenin</b></p>

          <div className="-mx-2 mt-4">
            {GOOGLE_DEMO.map((a) => (
              <button key={a.email} type="button" onClick={() => loginGoogle(a.name, a.email)} className="flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-left transition hover:bg-[#f1f3f4]">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full text-[14px] font-semibold text-white" style={{ background: a.color }}>{a.name[0]}</span>
                <span className="min-w-0 flex-1"><b className="block text-[13px] text-[#202124]">{a.name}</b><span className="block truncate text-[11px] text-[#5f6368]">{a.email}</span></span>
              </button>
            ))}
          </div>

          <div className="mt-2 border-t border-line pt-3">
            {!other ? (
              <button type="button" onClick={() => setOther(true)} className="flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-left text-[12px] font-medium text-[#1a73e8] transition hover:bg-[#f1f3f4]">
                <span className="flex size-9 items-center justify-center rounded-full border border-dashed border-[#9aa0a6] text-[#5f6368]"><Icon n="user" size={16} /></span>
                Gunakan akun lain
              </button>
            ) : (
              <form onSubmit={(e) => { e.preventDefault(); if (gName.trim().length < 2) return setGError('Isi nama kamu.'); if (!/\S+@\S+\.\S+/.test(gEmail)) return setGError('Email tidak valid.'); setGError(''); loginGoogle(gName.trim(), gEmail) }}>
                <div className="space-y-2">
                  <input value={gName} onChange={(e) => setGName(e.target.value)} placeholder="Nama lengkap" autoFocus className={input} />
                  <input value={gEmail} onChange={(e) => setGEmail(e.target.value)} type="email" placeholder="nama@gmail.com" className={input} />
                </div>
                {gError && <p className="mt-2 text-[11px] font-medium text-brand">{gError}</p>}
                <div className="mt-3 flex gap-2">
                  <button type="button" onClick={() => { setOther(false); setGError('') }} className="h-9 flex-1 rounded-full border border-line text-[12px] font-semibold text-[#5f6368] transition hover:bg-[#f1f3f4]">Batal</button>
                  <button type="submit" className="h-9 flex-1 rounded-full bg-[#1a73e8] text-[12px] font-semibold text-white transition hover:bg-[#1765cc]">Lanjutkan</button>
                </div>
              </form>
            )}
          </div>

          <p className="mt-4 rounded-lg bg-[#f8f9fa] px-3 py-2 text-[10px] leading-relaxed text-[#5f6368]">
            Mode prototipe: login Google disimulasikan dan tidak terhubung ke akun Google sungguhan.
          </p>
        </div>
      </Modal>
    )}
    </>
  )
}
