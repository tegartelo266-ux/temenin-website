import { useEffect, useMemo, useState } from 'react'
import { ADMIN_FEE, DURATIONS, PACKAGES, rupiah, talentPackages, type PackageId } from '../data'
import { useTalents } from '../talentStore'
import { Icon, Modal, useApp, Btn } from '../components/ui'
import { createOrder } from '../orders'
import { useAuth } from '../auth'

const input = 'h-11 w-full rounded-md border border-line bg-white px-3 text-[13px] font-medium text-[#060606] outline-none transition placeholder:text-[#bcbcbc] focus:border-brand focus:ring-2 focus:ring-brand/10 sm:h-[35px] sm:text-[12px]'
const lbl = 'mb-2 block text-[12px] font-semibold text-brand'

function Select({ value, onChange, children, className = '' }: { value: string; onChange: (v: string) => void; children: React.ReactNode; className?: string }) {
  return (
    <div className="relative">
      <select value={value} onChange={(e) => onChange(e.target.value)} className={`${input} appearance-none pr-8 ${value ? '' : 'text-[#bcbcbc]'} ${className}`}>{children}</select>
      <Icon n="chevron" size={12} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#999]" />
    </div>
  )
}
const Step = ({ n, children }: { n: number; children: string }) => (
  <div className="mb-5 flex items-center gap-2.5"><span className="flex size-[22px] items-center justify-center rounded-full bg-brand text-[12px] font-bold text-white">{n}</span><h3 className="text-[12px] font-bold">{children}</h3></div>
)

export default function Order({ params }: { params: URLSearchParams }) {
  const { go, toast, openTalent } = useApp()
  const { user } = useAuth()
  const talents = useTalents()
  const requestedTalent = talents.find((x) => x.id === (params.get('talent') || 'anastasya'))
  // Hanya talent online yang boleh masuk ke alur order.
  const initialTalent = requestedTalent?.online ? requestedTalent.id : (talents.find((x) => x.online) ?? talents[0])?.id ?? ''
  const wantedPkg = params.get('pkg') || ''
  const [talent, setTalent] = useState(initialTalent)
  const [pkg, setPkg] = useState(wantedPkg)
  const [dur, setDur] = useState('')
  const [time, setTime] = useState('')
  const [name, setName] = useState(user?.name.split(' ')[0] ?? '')
  const [note, setNote] = useState('')
  const [agree, setAgree] = useState(false)
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [modal, setModal] = useState<'terms' | 'guide' | null>(null)

  const p = PACKAGES.find((x) => x.id === pkg)
  const t = talents.find((x) => x.id === talent)
  const packages = t ? talentPackages(t) : []
  const service = p && dur ? p.perHour * Number(dur) : 0
  const total = service ? service + ADMIN_FEE : 0
  const rows = useMemo(() => [['Biaya Layanan', service], ['Biaya Admin', service ? ADMIN_FEE : 0]] as const, [service])

  // Kalau paket dari URL tidak tersedia untuk talent ini, kosongkan.
  useEffect(() => {
    if (!t) return
    if (pkg && !t.packages.includes(pkg as PackageId)) setPkg('')
  }, [t, pkg])

  // Kalau talent diganti, buang paket lama yang tidak tersedia untuk talent baru.
  const changeTalent = (v: string) => {
    setTalent(v)
    const next = talents.find((x) => x.id === v)
    if (next && pkg && !next.packages.includes(pkg as PackageId)) setPkg('')
  }

  const submit = async () => {
    if (!t) return toast('Talent tidak tersedia')
    if (!t.online) return toast('Talent sedang offline, pilih talent lain ya')
    if (saving) return
    const e: Record<string, string> = {}
    if (!pkg) e.pkg = 'Pilih paket'
    if (!dur) e.dur = 'Pilih durasi'
    if (!/^([01]?\d|2[0-3])[.:][0-5]\d$/.test(time.trim())) e.time = 'Format 22.00'
    if (name.trim().length < 2) e.name = 'Isi nama panggilan'
    setErrors(e)
    if (Object.keys(e).length) return toast('Lengkapi data pesananmu dulu ya')
    if (!agree) return toast('Setujui ketentuan yang berlaku')
    if (!user) return toast('Masuk dulu untuk melanjutkan order')
    const id = 'TMN-' + Math.random().toString(36).slice(2, 8).toUpperCase()
    setSaving(true)
    try {
      await createOrder({ id, userId: user.id, talentId: talent, pkg, dur: Number(dur), time: time.trim(), note, total })
      go(`/bayar?order=${id}`)
    } catch {
      toast('Gagal membuat pesanan. Coba lagi.')
    } finally {
      setSaving(false)
    }
  }
  const err = (k: string) => errors[k] && <p className="mt-1 text-[10px] text-brand">{errors[k]}</p>
  const bad = (k: string) => (errors[k] ? 'border-brand' : '')
  const card = 'rounded-lg border border-line bg-white p-4 sm:p-5'

  if (!t) {
    return (
      <div className="mx-auto max-w-md px-5 pt-16 text-center">
        <p className="font-bold">Talent tidak tersedia</p>
        <p className="mt-1 text-[12px] text-[#6b6b6b]">Talent yang kamu pilih sudah tidak ada. Yuk pilih talent lain.</p>
        <Btn className="mt-4 h-9 px-5" onClick={() => go('/')}>Cari talent lain</Btn>
      </div>
    )
  }

  return (
    <div className="mx-auto grid w-full max-w-[1100px] items-start gap-4 px-4 pt-6 sm:px-5 lg:grid-cols-[1fr_240px]">
      <div className="stagger mx-auto w-full max-w-[607px] space-y-4 lg:ml-auto">
        <section className={card}>
          <Step n={1}>Paket Kamu</Step>
          <div className="grid gap-x-3 gap-y-5 sm:grid-cols-2">
            <div><label className={lbl}>Nama Talent</label>
              <Select value={talent} onChange={changeTalent}>{[...talents].filter((x) => x.online).sort((a, b) => a.name.localeCompare(b.name, 'id', { sensitivity: 'base' })).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</Select></div>
            <div><label className={lbl}>Paket</label>
              <Select value={pkg} onChange={setPkg} className={bad('pkg')}><option value="">Tentukan paket kamu</option>{packages.map((x) => <option key={x.id} value={x.id}>{x.label} - {rupiah(x.perHour)}/jam</option>)}</Select>{err('pkg')}</div>
            <div><label className={lbl}>Durasi</label>
              <Select value={dur} onChange={setDur} className={bad('dur')}><option value="">Tentukan durasinya</option>{DURATIONS.map((d) => <option key={d} value={d}>{d} Jam</option>)}</Select>{err('dur')}</div>
            <div><label className={lbl}>Jam Mulai</label>
              <div className="flex gap-1.5">
                <input value={time} onChange={(e) => setTime(e.target.value)} placeholder="Contoh : 22.00" className={`${input} ${bad('time')}`} />
                <span className="flex h-11 w-[53px] shrink-0 items-center justify-center rounded-md border border-brand-line bg-brand-soft text-[12px] font-semibold text-brand sm:h-[35px]">WIB</span>
              </div>{err('time')}</div>
          </div>
          <p className="mt-4 text-[12px] font-medium">Bingung pilih paket ? <button onClick={() => setModal('guide')} className="text-brand underline">Cek disini</button></p>
          <button onClick={() => openTalent(talent)} className="mt-4 flex w-full items-center gap-3 rounded-lg border border-line p-2 text-left transition hover:border-[#ff7597] hover:bg-brand-soft/50">
            <img src={t.photo} alt="" className="size-10 rounded-md object-cover" />
            <span className="flex-1 text-[12px]"><b>{t.name}</b><span className="block text-[10px] text-[#6b6b6b]">{t.city} · {t.age} thn · {t.online ? 'Online' : 'Offline'}</span></span>
            <span className="text-[10px] font-semibold text-brand">Lihat profil</span>
          </button>
        </section>

        <section className={card}>
          <Step n={2}>Data Diri Kamu</Step>
          <div className="space-y-5">
            <div><label className={lbl}>Nama Panggilan</label><input value={name} onChange={(e) => setName(e.target.value)} placeholder="Contoh : Carlos" className={`${input} ${bad('name')}`} />{err('name')}</div>
            <div><label className={lbl}>Catatan <span className="font-medium text-[#bcbcbc]">(Optional)</span></label>
              <textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Preferensi talent, waktu mulai, dll..." className={`${input} h-[120px] resize-none py-3`} /></div>
          </div>
        </section>
      </div>

      <aside className="stagger mx-auto w-full max-w-[607px] lg:sticky lg:top-24 lg:mx-0 lg:max-w-none">
        <div className={`${card} !p-4`}>
          <h3 className="text-[12px] font-bold">Ringkasan Pesanan</h3>
          <p className="mt-1 text-[11px] text-[#444]">Pembayaran via QRIS langsung di website</p>
          <div className="mt-3 flex justify-between text-[11px]"><span className="text-[#6b6b6b]">{p ? p.label : 'Paket'} · {dur ? `${dur} Jam` : '-'}</span><b className="transition-all">{service ? rupiah(service) : 'Rp 0'}</b></div>
          <div className="my-3 border-t border-line" />
          {rows.map(([l, v]) => <div key={l} className="mb-1.5 flex justify-between text-[10px] text-[#bcbcbc]"><span>{l}</span><span>{rupiah(v)}</span></div>)}
          <div className="my-3 border-t border-line" />
          <div className="flex justify-between text-[11px] font-bold text-brand"><span className="text-ink">Total</span><span key={total} className="animate-fade">{rupiah(total)}</span></div>
          <button onClick={submit} disabled={saving} className="mt-4 h-11 w-full rounded-md bg-brand text-[12px] font-semibold text-white transition hover:bg-brand-dark active:scale-[.98] disabled:opacity-60 sm:h-9 sm:text-[11px]">{saving ? 'Menyimpan pesanan...' : 'Lanjut ke Pembayaran'}</button>
          <label className="mt-3 flex cursor-pointer items-center gap-2 text-[11px] sm:text-[10px]">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="size-4 shrink-0 accent-[#c2003f] sm:size-3.5" />
            <span>Saya menyetujui <button type="button" onClick={(e) => { e.preventDefault(); setModal('terms') }} className="text-brand underline">Ketentuan</button> yang berlaku</span>
          </label>
        </div>
      </aside>

      {modal === 'terms' && (
        <Modal onClose={() => setModal(null)}><div className="p-6">
          <h3 className="mb-3 text-[16px] font-bold">Ketentuan Layanan</h3>
          <ul className="list-disc space-y-2 pl-4 text-[12px] leading-relaxed text-[#263346]">
            <li>Layanan hanya untuk ngobrol, telepon, dan video call yang sopan.</li>
            <li>Pembayaran dilakukan lewat QRIS di website sebelum sesi chat dimulai.</li>
            <li>Reschedule maksimal 2 jam sebelum jadwal.</li>
            <li>Dilarang merekam atau menyebarkan percakapan tanpa izin.</li>
          </ul>
          <Btn className="mt-5 h-9 w-full" onClick={() => { setAgree(true); setModal(null) }}>Saya setuju</Btn>
        </div></Modal>
      )}
      {modal === 'guide' && (
        <Modal onClose={() => setModal(null)}><div className="p-6">
          <h3 className="mb-3 text-[16px] font-bold">Panduan Paket</h3>
          <div className="space-y-2">
            {packages.map((x) => (
              <button key={x.id} onClick={() => { setPkg(x.id); setModal(null); toast(`Paket ${x.label} dipilih`) }} className="flex w-full items-center justify-between rounded-lg border border-line p-3 text-left transition hover:border-[#ff7597] hover:bg-brand-soft">
                <span><b className="text-[13px]">{x.label}</b><span className="block text-[11px] text-[#6b6b6b]">{x.id === 'chat' ? 'Ngobrol lewat chat di website' : x.id === 'call' ? 'Telepon suara langsung' : 'Tatap muka lewat video'}</span></span>
                <b className="text-[12px] text-brand">{rupiah(x.perHour)}/jam</b>
              </button>
            ))}
          </div>
        </div></Modal>
      )}
    </div>
  )
}
