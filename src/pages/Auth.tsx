import { useState } from 'react'
import { users, session, useAuth } from '../store'
import { Icon, useApp } from '../components/ui'

const input = 'h-11 w-full rounded-lg border border-line bg-white px-3.5 text-[13px] font-medium outline-none transition placeholder:text-[#bcbcbc] focus:border-brand focus:ring-2 focus:ring-brand/10'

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
