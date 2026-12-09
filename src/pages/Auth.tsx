import { useState } from 'react'
import { useAuth } from '../auth'
import { supabase } from '../lib/supabase'
import { Icon, useApp } from '../components/ui'

const input = 'h-11 w-full rounded-lg border border-line bg-white px-3.5 text-[13px] font-medium outline-none transition placeholder:text-[#bcbcbc] focus:border-brand focus:ring-2 focus:ring-brand/10'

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

export default function Auth({ mode, params }: { mode: 'login' | 'register'; params: URLSearchParams }) {
  const { go, toast } = useApp()
  const { signIn, signUp } = useAuth()
  const next = params.get('next') || '/'
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const reg = mode === 'register'
  const q = next !== '/' ? `?next=${encodeURIComponent(next)}` : ''

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (reg && name.trim().length < 2) return setError('Isi nama kamu.')
    if (!/\S+@\S+\.\S+/.test(email)) return setError('Email tidak valid.')
    if (pw.length < 6) return setError('Kata sandi minimal 6 karakter.')
    setBusy(true)
    const res = reg ? await signUp(name.trim(), email, pw) : await signIn(email, pw)
    setBusy(false)
    if (res.error) return setError(res.error)
    toast(reg ? `Akun dibuat. Selamat datang, ${name.trim()}!` : 'Berhasil masuk.')
    localStorage.removeItem('tmn_oauth_next')
    // Admin → dashboard, talent → portal talent, user → halaman tujuan.
    const home = next === '/' || next === ''
    const target = home && res.user?.role === 'admin' ? '/admin' : home && res.user?.role === 'talent' ? '/talent' : next
    window.location.hash = target
  }

  const google = async () => {
    setError('')
    localStorage.setItem('tmn_oauth_next', JSON.stringify({ next, at: Date.now() }))
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}${window.location.pathname}`,
        queryParams: { prompt: 'select_account' },
      },
    })
    if (oauthError) {
      localStorage.removeItem('tmn_oauth_next')
      setError(oauthError.message)
    }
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
        <div className="mt-5">
          <button type="button" onClick={google} className="flex h-11 w-full items-center justify-center gap-3 rounded-full border border-line bg-white text-[13px] font-semibold text-[#3c4043] transition hover:bg-[#f8f8f8] active:scale-[.99]">
            <GoogleG /> Lanjutkan dengan Google
          </button>
        </div>
        <div className="my-4 flex items-center gap-3">
          <span className="h-px flex-1 bg-line" />
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#999]">atau</span>
          <span className="h-px flex-1 bg-line" />
        </div>
        <div className="mt-2 space-y-4">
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
