import { useMemo, useRef, useState } from 'react'
import { type Talent } from '../data'
import { useTalents } from '../talentStore'
import { Icon, useApp, Btn } from '../components/ui'

const field = 'h-10 w-full rounded-md border border-[#dedede] bg-[#f4f4f4] px-3 text-[12px] text-ink outline-none transition focus:border-brand focus:bg-white sm:h-[34px] sm:text-[11px]'

function Card({ t }: { t: Talent }) {
  const { openTalent } = useApp()
  return (
    <article onClick={() => openTalent(t.id)} className="group cursor-pointer overflow-hidden rounded-xl border border-[#dedede] bg-white transition duration-300 hover:-translate-y-1.5 hover:border-[#ff7597] hover:shadow-[0_14px_36px_rgba(194,0,63,.16)]">
      <div className="relative aspect-[4/5] overflow-hidden">
        <img src={t.photo} alt={t.name} loading="lazy" className={`size-full object-cover transition duration-500 group-hover:scale-105 ${t.online ? '' : 'grayscale'}`} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/25 to-transparent" />
        <span className={`absolute left-2 top-2 rounded-full px-2 py-0.5 text-[9px] font-semibold text-white ${t.online ? 'bg-[#00c954]' : 'bg-[#8e8e93]'}`}>{t.online ? 'Online' : 'Offline'}</span>
        <span className="absolute right-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[9px] font-semibold text-brand">{t.gender}</span>
        <span className="absolute bottom-2 left-2 text-[8px] text-white/80">● {t.credit}</span>
      </div>
      <div className="p-3">
        <div className="flex items-center gap-1.5 text-[11px] font-bold text-ink">
          {t.name}
          {t.isNew && <span className="rounded bg-brand px-1 py-px text-[7px] font-semibold text-white">Baru</span>}
          <span className="text-[10px]">🇮🇩</span>
        </div>
        <div className="mt-1.5 flex flex-wrap gap-x-2.5 gap-y-0.5 text-[9px] text-[#6b6b6b]">
          <span className="flex items-center gap-1"><Icon n="pin" size={9} />{t.city}</span>
          <span>{t.age} thn</span>
          <span>{t.height}cm / {t.weight}kg</span>
        </div>
        <p className="mt-2 line-clamp-1 border-l-2 border-[#ff7597] pl-1.5 text-[9px] italic text-[#263346]">“{t.quote}”</p>
        <button onClick={(e) => { e.stopPropagation(); openTalent(t.id) }} className="mt-3 h-9 w-full rounded-md border border-[#ffa1bb] text-[11px] font-semibold text-brand transition group-hover:bg-brand group-hover:text-white hover:!bg-brand-dark sm:h-[26px] sm:text-[10px]">Lihat Profil</button>
      </div>
    </article>
  )
}

export default function Home() {
  const { toast } = useApp()
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const [gender, setGender] = useState('')
  const [city, setCity] = useState('')
  const [age, setAge] = useState('')
  const [applied, setApplied] = useState({ q: '', status: '', gender: '', city: '', age: '' })
  const filterRef = useRef<HTMLDivElement>(null)
  const talents = useTalents()
  const cities = useMemo(() => [...new Set(talents.map((t) => t.city))].sort(), [talents])

  const list = talents
    .filter((t) => {
      const a = applied
      if (a.q && !t.name.toLowerCase().includes(a.q.toLowerCase()) && !t.city.toLowerCase().includes(a.q.toLowerCase())) return false
      if (a.status === 'online' && !t.online) return false
      if (a.status === 'offline' && t.online) return false
      if (a.gender && t.gender !== a.gender) return false
      if (a.city && t.city !== a.city) return false
      if (a.age) {
        const [lo, hi] = a.age.split('-').map(Number)
        if (t.age < lo || t.age > hi) return false
      }
      return true
    })
    // Online selalu di atas; di dalam tiap kelompok urut A–Z.
    .sort((a, b) => {
      if (a.online !== b.online) return Number(b.online) - Number(a.online)
      return a.name.localeCompare(b.name, 'id', { sensitivity: 'base' })
    })
  const apply = () => { setApplied({ q, status, gender, city, age }); toast('Filter diterapkan') }
  const reset = () => { setQ(''); setStatus(''); setGender(''); setCity(''); setAge(''); setApplied({ q: '', status: '', gender: '', city: '', age: '' }) }
  const nearest = () => {
    toast('Mencari talent terdekat dari lokasimu...')
    setTimeout(() => { setCity('Bogor'); setApplied({ q: '', status: '', gender: '', city: 'Bogor', age: '' }); toast('Menampilkan talent di sekitar Bogor') }, 700)
    filterRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  return (
    <div className="mx-auto max-w-[1100px] px-4 pb-6 sm:px-5">
      <section className="stagger flex flex-col items-center pt-8 text-center">
        <p className="text-[10px] font-bold uppercase tracking-wider text-brand">Update setiap minggu!</p>
        <h1 className="mt-4 text-[27px] font-bold leading-[1.14] tracking-tight text-ink min-[360px]:text-[30px] sm:text-[40px] lg:text-[48px]">Cari Temen Ngobrol<br /><span className="text-brand">Lebih Mudah</span></h1>
        <Btn variant="outline" className="mt-5 h-10 bg-brand-soft px-5 sm:h-[30px]" onClick={nearest}><Icon n="user" size={12} />Cari Talent Terdekat</Btn>
      </section>

      <section ref={filterRef} className="mx-auto mt-8 rounded-xl border border-line bg-white p-4 shadow-[0_0_36px_rgba(211,209,216,.25)] sm:mt-10">
        <div className="grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr_1fr_auto]">
          <label className="block"><span className="mb-1.5 block text-[10px] font-bold uppercase text-[#263346]">Ngobrol sama siapa hari ini?</span>
            <input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && apply()} placeholder="Ketik nama talent..." className={field} /></label>
          <label className="block"><span className="mb-1.5 block text-[10px] font-bold uppercase text-[#263346]">Status</span>
            <select value={status} onChange={(e) => setStatus(e.target.value)} className={field}><option value="">Semua Status</option><option value="online">Online</option><option value="offline">Offline</option></select></label>
          <label className="block"><span className="mb-1.5 block text-[10px] font-bold uppercase text-[#263346]">Gender</span>
            <select value={gender} onChange={(e) => setGender(e.target.value)} className={field}><option value="">Semua Gender</option><option>Perempuan</option><option>Laki-laki</option></select></label>
          <label className="block"><span className="mb-1.5 block text-[10px] font-bold uppercase text-[#263346]">Kota</span>
            <select value={city} onChange={(e) => setCity(e.target.value)} className={field}><option value="">Semua Kota</option>{cities.map((c) => <option key={c}>{c}</option>)}</select></label>
          <label className="block"><span className="mb-1.5 block text-[10px] font-bold uppercase text-[#263346]">Usia</span>
            <select value={age} onChange={(e) => setAge(e.target.value)} className={field}><option value="">Semua Usia</option><option value="18-21">18 - 21 thn</option><option value="22-25">22 - 25 thn</option><option value="26-35">26 - 35 thn</option></select></label>
          <div className="flex gap-2 sm:col-span-2 lg:col-span-1">
            <Btn variant="outline" className="h-10 flex-1 rounded-md px-5 sm:h-[34px]" onClick={reset}>Reset</Btn>
            <Btn className="h-10 flex-1 rounded-md px-5 sm:h-[34px]" onClick={apply}>Terapkan</Btn>
          </div>
        </div>
      </section>

      {list.length ? (
        <section key={JSON.stringify(applied)} className="stagger mt-6 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {list.map((t) => <Card key={t.id} t={t} />)}
        </section>
      ) : (
        <div className="mt-6 animate-pop rounded-xl border border-dashed border-[#ffa1bb] bg-white py-16 text-center">
          <p className="text-[14px] font-bold">Talent tidak ditemukan</p>
          <p className="mt-1 text-[12px] text-[#6b6b6b]">Coba ubah filter pencarianmu.</p>
          <Btn className="mt-4 h-8 px-5" onClick={reset}>Reset filter</Btn>
        </div>
      )}
    </div>
  )
}
