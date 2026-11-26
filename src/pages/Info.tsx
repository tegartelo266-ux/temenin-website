import { PACKAGES, rupiah } from '../data'
import { useApp, Btn } from '../components/ui'

const Head = ({ kicker, title }: { kicker: string; title: string }) => (
  <div className="mb-8 text-center sm:mb-10"><p className="text-[10px] font-bold uppercase tracking-wider text-brand">{kicker}</p><h1 className="mt-3 text-[28px] font-bold leading-tight tracking-tight sm:text-[34px] lg:text-[40px]">{title}</h1></div>
)

export function Layanan() {
  const { go } = useApp()
  const icons = ['💬', '📞', '🎥']
  const desc = ['Ngobrol santai lewat chat, cerita apa aja tanpa dihakimi.', 'Telepon suara langsung dengan talent pilihanmu.', 'Video call tatap muka biar makin akrab.']
  return (
    <div className="mx-auto max-w-[1000px] px-4 pt-8 sm:px-5">
      <Head kicker="Layanan kami" title="Pilih cara ngobrol favoritmu" />
      <div className="stagger grid gap-5 md:grid-cols-3">
        {PACKAGES.map((p, i) => (
          <div key={p.id} className="group rounded-2xl border border-line bg-white p-6 text-center transition duration-300 hover:-translate-y-1.5 hover:border-[#ff7597] hover:shadow-[0_14px_36px_rgba(194,0,63,.16)]">
            <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-brand-soft text-[26px] transition group-hover:scale-110">{icons[i]}</div>
            <h3 className="mt-4 text-[16px] font-bold">{p.label}</h3>
            <p className="mt-2 min-h-[54px] text-[12px] leading-relaxed text-[#6b6b6b]">{desc[i]}</p>
            <p className="mt-3 text-[20px] font-bold text-brand">{rupiah(p.perHour)}<span className="text-[11px] font-medium text-[#6b6b6b]"> /jam</span></p>
            <Btn className="mt-4 h-9 w-full" onClick={() => go('/order')}>Pesan sekarang</Btn>
          </div>
        ))}
      </div>
      <div className="stagger mt-12 grid gap-4 rounded-2xl border border-line bg-white p-6 md:grid-cols-3">
        {['Pilih talent yang cocok', 'Isi form order', 'Bayar dengan QRIS & mulai chat'].map((s, i) => (
          <div key={s} className="flex items-center gap-3"><span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand text-[13px] font-bold text-white">{i + 1}</span><span className="text-[13px] font-semibold">{s}</span></div>
        ))}
      </div>
    </div>
  )
}

const PROMOS = [
  { code: 'NEWBIE', title: 'Diskon 20% pengguna baru', note: 'Untuk order pertamamu di Temenin.', tint: 'from-[#c2003f] to-[#ff5c8a]' },
  { code: 'MALAMJUMAT', title: 'Gratis +1 jam Chatting', note: 'Order 2 jam setiap Jumat malam.', tint: 'from-[#6a1b9a] to-[#c2003f]' },
  { code: 'VCHEMAT', title: 'Hemat Rp 15.000 Video Call', note: 'Minimal order 3 jam.', tint: 'from-[#ff7597] to-[#ffa14a]' },
]
export function Promo() {
  const { toast, go } = useApp()
  return (
    <div className="mx-auto max-w-[1000px] px-4 pt-8 sm:px-5">
      <Head kicker="Promo" title="Lagi ada yang hemat nih" />
      <div className="stagger grid gap-5 md:grid-cols-3">
        {PROMOS.map((p) => (
          <div key={p.code} className="overflow-hidden rounded-2xl border border-line bg-white transition duration-300 hover:-translate-y-1.5 hover:shadow-xl">
            <div className={`bg-gradient-to-br ${p.tint} p-6 text-white`}><p className="text-[10px] font-semibold uppercase tracking-wider opacity-80">Kode promo</p><p className="mt-1 text-[24px] font-bold">{p.code}</p></div>
            <div className="p-5"><h3 className="text-[14px] font-bold">{p.title}</h3><p className="mt-1 text-[12px] text-[#6b6b6b]">{p.note}</p>
              <div className="mt-4 flex gap-2">
                <Btn variant="outline" className="h-9 flex-1" onClick={() => { navigator.clipboard?.writeText(p.code); toast(`Kode ${p.code} disalin`) }}>Salin kode</Btn>
                <Btn className="h-9 flex-1" onClick={() => go('/order')}>Pakai</Btn>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

const POSTS = [
  { id: 1, tag: 'Tips', title: '5 cara memulai obrolan yang nyambung', img: 'd1fe4', body: 'Mulai dari pertanyaan terbuka, dengarkan jawabannya, dan jangan takut diam sebentar. Obrolan terbaik tumbuh dari rasa penasaran yang tulus.' },
  { id: 2, tag: 'Kesehatan', title: 'Kenapa curhat bisa bikin lega', img: '86163', body: 'Menceritakan perasaan membantu otak memproses emosi. Punya teman ngobrol yang netral membuat prosesnya lebih ringan.' },
  { id: 3, tag: 'Panduan', title: 'Cara order di Temenin dalam 3 langkah', img: '754e0', body: 'Pilih talent, isi form order dengan paket dan jam mulai, bayar dengan QRIS, lalu mulai chat langsung di website. Selesai!' },
]
import { useState } from 'react'
import { Modal } from '../components/ui'
export function Blog() {
  const [open, setOpen] = useState<number | null>(null)
  const post = POSTS.find((p) => p.id === open)
  return (
    <div className="mx-auto max-w-[1000px] px-4 pt-8 sm:px-5">
      <Head kicker="Blog" title="Cerita & tips dari Temenin" />
      <div className="stagger grid gap-5 md:grid-cols-3">
        {POSTS.map((p) => (
          <article key={p.id} onClick={() => setOpen(p.id)} className="group cursor-pointer overflow-hidden rounded-2xl border border-line bg-white transition duration-300 hover:-translate-y-1.5 hover:shadow-xl">
            <div className="aspect-[4/3] overflow-hidden"><img src={`/assets/talent-${p.img}.jpg`} alt="" className="size-full object-cover transition duration-500 group-hover:scale-105" /></div>
            <div className="p-5"><span className="rounded-full bg-brand-soft px-2.5 py-1 text-[10px] font-semibold text-brand">{p.tag}</span><h3 className="mt-3 text-[14px] font-bold leading-snug">{p.title}</h3><p className="mt-2 text-[11px] font-semibold text-brand">Baca selengkapnya →</p></div>
          </article>
        ))}
      </div>
      {post && <Modal onClose={() => setOpen(null)}><img src={`/assets/talent-${post.img}.jpg`} alt="" className="h-40 w-full object-cover sm:h-48" /><div className="p-6"><span className="rounded-full bg-brand-soft px-2.5 py-1 text-[10px] font-semibold text-brand">{post.tag}</span><h3 className="mt-3 text-[18px] font-bold">{post.title}</h3><p className="mt-3 text-[13px] leading-relaxed text-[#263346]">{post.body}</p></div></Modal>}
    </div>
  )
}
