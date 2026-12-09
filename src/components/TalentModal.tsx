import { useState } from 'react'
import { talentPackages } from '../data'
import { useTalents } from '../talentStore'
import { Modal, Icon, useApp, Btn } from './ui'

export function TalentModal({ id, onClose }: { id: string; onClose: () => void }) {
  const { go } = useApp()
  const talents = useTalents()
  const [offline, setOffline] = useState(false)
  const t = talents.find((x) => x.id === id)

  if (!t) return null

  return (
    <Modal onClose={onClose} wide={!offline}>
      {offline ? (
        <div className="px-6 py-10 text-center">
          <div className="mx-auto flex size-20 items-center justify-center rounded-full bg-brand-soft ring-8 ring-brand-soft/60">
            <span className="text-[38px] leading-none" role="img" aria-label="Minta maaf">🙏</span>
          </div>
          <h2 className="mt-5 text-[18px] font-bold">Maaf, talent sedang offline</h2>
          <p className="mt-2 text-[12px] leading-relaxed text-[#6b6b6b]">
            <b className="text-ink">{t.name}</b> belum online sekarang. Cari talent lain yang sedang online, yuk — mereka siap ngobrol.
          </p>
          <div className="mt-5 space-y-2">
            <Btn className="h-11 w-full" onClick={() => { onClose(); go('/') }}>Cari talent online</Btn>
            <Btn variant="outline" className="h-11 w-full" onClick={onClose}>Nanti saja</Btn>
          </div>
        </div>
      ) : (
        <div className="grid md:grid-cols-[1fr_1fr]">
          <div className="relative h-[240px] sm:h-[300px] md:h-auto md:min-h-[271px]">
            <img src={t.photo} alt={t.name} className={`absolute inset-0 size-full object-cover ${t.online ? '' : 'grayscale'}`} />
            <span className={`absolute left-3 top-3 rounded-full px-2 py-0.5 text-[10px] font-semibold text-white ${t.online ? 'bg-[#00c954]' : 'bg-[#8e8e93]'}`}>{t.online ? 'Online' : 'Offline'}</span>
            <span className="absolute bottom-3 left-3 text-[8px] text-white/80">● {t.credit}</span>
          </div>
          <div className="flex flex-col p-5 sm:p-6">
            <h2 className="text-[22px] font-bold text-ink">{t.name}</h2>
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#263346]">
              <span className="flex items-center gap-1"><img src="/assets/location.svg" alt="" className="size-3.5" />{t.city}</span>
              <span className="flex items-center gap-1 text-[#6b6b6b]"><Icon n="cal" size={11} />{t.age} thn</span>
              <span className="flex items-center gap-1 text-[#6b6b6b]"><Icon n="ruler" size={11} />{t.height}cm / {t.weight}kg</span>
            </div>
            <div className="mt-4">
              <p className="text-[11px] font-semibold text-[#6b6b6b]">Paket tersedia</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {talentPackages(t).map((p) => (
                  <span key={p.id} className="inline-flex items-center gap-1 rounded-full border border-brand-line bg-brand-soft px-2.5 py-1 text-[10px] font-semibold text-brand">
                    {p.id === 'chat' ? '💬' : p.id === 'call' ? '📞' : '🎥'} {p.label}
                  </span>
                ))}
              </div>
            </div>
            <p className="mt-5 border-l-2 border-[#ff7597] pl-2.5 text-[11px] leading-relaxed text-[#263346]">“{t.quote}”</p>
            <p className="mt-5 text-[12px] font-semibold text-ink">Yang dia suka</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {t.likes.map((l) => <span key={l} className="rounded-full border border-line bg-[#f4f4f4] px-2.5 py-1 text-[10px] font-medium text-[#263346]">{l}</span>)}
            </div>
            <button onClick={() => { if (!t.online) return setOffline(true); onClose(); go(`/order?talent=${t.id}`) }} className="mt-6 h-[38px] rounded-lg bg-brand text-[12px] font-semibold text-white transition hover:bg-brand-dark active:scale-[.98] md:mt-auto">Mulai Ngobrol</button>
          </div>
        </div>
      )}
    </Modal>
  )
}
