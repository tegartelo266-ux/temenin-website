import { useEffect, useMemo, useState } from 'react'
import { PACKAGES, type PackageId, type Talent, talentPackages } from '../../data'
import { talentApi, useTalents } from '../../talentStore'
import { createTalentAccount, listTalentAccounts } from '../../talentAccounts'
import { Btn, Icon, Modal, useApp } from '../ui'

type Draft = {
  name: string
  city: string
  gender: 'Perempuan' | 'Laki-laki'
  age: string
  height: string
  weight: string
  online: boolean
  packages: PackageId[]
  quote: string
  bio: string
  likes: string
  credit: string
  photo: string
}

const input = 'h-10 w-full rounded-lg border border-line bg-white px-3 text-[12px] outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/10'
const label = 'mb-1.5 block text-[11px] font-semibold text-brand'

const blank = (): Draft => ({
  name: '',
  city: '',
  gender: 'Perempuan',
  age: '22',
  height: '160',
  weight: '50',
  online: true,
  packages: ['chat', 'call', 'vc'],
  quote: '',
  bio: '',
  likes: '',
  credit: 'temenin.com',
  photo: '/assets/talent-d1fe4.jpg',
})

const fromTalent = (t: Talent): Draft => ({
  name: t.name,
  city: t.city,
  gender: t.gender,
  age: String(t.age),
  height: String(t.height),
  weight: String(t.weight),
  online: t.online,
  packages: [...t.packages],
  quote: t.quote,
  bio: t.bio,
  likes: t.likes.join(', '),
  credit: t.credit,
  photo: t.photo,
})

function TalentForm({ initial, existingEmail, onSaved, onClose }: { initial?: Talent; existingEmail?: string; onSaved?: () => void; onClose: () => void }) {
  const { toast } = useApp()
  const [draft, setDraft] = useState<Draft>(() => (initial ? fromTalent(initial) : blank()))
  const [errs, setErrs] = useState<Record<string, string>>({})
  const [accountEmail, setAccountEmail] = useState('')
  const [accountPassword, setAccountPassword] = useState('')

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((d) => ({ ...d, [key]: value }))
  const togglePackage = (id: PackageId) =>
    setDraft((d) => ({ ...d, packages: d.packages.includes(id) ? d.packages.filter((x) => x !== id) : [...d.packages, id] }))

  const [uploading, setUploading] = useState(false)

  const onPhoto = async (file?: File) => {
    if (!file || uploading) return
    if (file.size > 8_000_000) return toast('Ukuran foto maksimal 8 MB')
    setUploading(true)
    try {
      set('photo', await talentApi.uploadPhoto(file))
      toast('Foto berhasil diupload')
    } catch {
      toast('Gagal upload foto. Pastikan kamu login sebagai admin.')
    } finally {
      setUploading(false)
    }
  }

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    const next: Record<string, string> = {}
    if (draft.name.trim().length < 2) next.name = 'Nama minimal 2 karakter'
    if (!draft.city.trim()) next.city = 'Isi kota'
    const age = Number(draft.age)
    const height = Number(draft.height)
    const weight = Number(draft.weight)
    if (!age || age < 17 || age > 80) next.age = 'Usia 17–80'
    if (!height || height < 130 || height > 210) next.height = 'Tinggi 130–210 cm'
    if (!weight || weight < 30 || weight > 150) next.weight = 'Berat 30–150 kg'
    if (!draft.packages.length) next.packages = 'Pilih minimal 1 paket'

    const needAccount = !existingEmail && (initial ? Boolean(accountEmail.trim() || accountPassword) : true)
    if (needAccount) {
      if (!/^\S+@\S+\.\S+$/.test(accountEmail.trim())) next.accountEmail = 'Email akun tidak valid'
      if (accountPassword.length < 6) next.accountPassword = 'Password minimal 6 karakter'
    }

    setErrs(next)
    if (Object.keys(next).length) return

    const quote = draft.quote.trim() || 'Siap jadi temen ngobrolmu'
    const payload = {
      name: draft.name.trim(),
      city: draft.city.trim(),
      gender: draft.gender,
      age,
      height,
      weight,
      online: draft.online,
      packages: draft.packages,
      quote,
      bio: draft.bio.trim() || quote,
      likes: draft.likes.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 8),
      credit: draft.credit.trim() || 'temenin.com',
      photo: draft.photo || '/assets/talent-d1fe4.jpg',
      ...(initial ? { isNew: initial.isNew } : {}),
    }

    let talentId = initial?.id ?? ''
    try {
      if (initial) await talentApi.update(initial.id, payload)
      else talentId = await talentApi.create(payload)
      if (needAccount) await createTalentAccount(talentId, accountEmail.trim(), accountPassword, payload.name)
      onSaved?.()
      toast(initial ? `${payload.name} diperbarui` : `${payload.name} ditambahkan`)
      onClose()
    } catch (err) {
      // Kalau talent baru gagal dibuatkan akun, batalkan talent-nya.
      if (!initial && talentId) {
        try {
          await talentApi.remove(talentId)
        } catch {
          /* abaikan */
        }
      }
      toast(err instanceof Error ? err.message : 'Gagal menyimpan talent')
    }
  }

  return (
    <Modal onClose={onClose} wide>
      <form onSubmit={save} className="p-5 sm:p-6">
        <div className="pr-8">
          <h2 className="text-[18px] font-bold">{initial ? 'Edit talent' : 'Tambah talent'}</h2>
          <p className="mt-1 text-[11px] text-[#6b6b6b]">Perubahan langsung tampil di website.</p>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div><label className={label}>Nama</label><input value={draft.name} onChange={(e) => set('name', e.target.value)} className={input} placeholder="Nama talent" />{errs.name && <p className="mt-1 text-[10px] text-brand">{errs.name}</p>}</div>
          <div><label className={label}>Kota</label><input value={draft.city} onChange={(e) => set('city', e.target.value)} className={input} placeholder="Contoh: Bandung" />{errs.city && <p className="mt-1 text-[10px] text-brand">{errs.city}</p>}</div>
          <div><label className={label}>Gender</label><select value={draft.gender} onChange={(e) => set('gender', e.target.value as Draft['gender'])} className={input}><option>Perempuan</option><option>Laki-laki</option></select></div>
          <div><label className={label}>Usia</label><input value={draft.age} onChange={(e) => set('age', e.target.value)} type="number" className={input} />{errs.age && <p className="mt-1 text-[10px] text-brand">{errs.age}</p>}</div>
          <div><label className={label}>Tinggi (cm)</label><input value={draft.height} onChange={(e) => set('height', e.target.value)} type="number" className={input} />{errs.height && <p className="mt-1 text-[10px] text-brand">{errs.height}</p>}</div>
          <div><label className={label}>Berat (kg)</label><input value={draft.weight} onChange={(e) => set('weight', e.target.value)} type="number" className={input} />{errs.weight && <p className="mt-1 text-[10px] text-brand">{errs.weight}</p>}</div>
          <div className="sm:col-span-2"><label className={label}>Status</label>
            <div className="flex gap-2">
              <button type="button" onClick={() => set('online', true)} className={`inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg border text-[12px] font-semibold transition ${draft.online ? 'border-[#b7ebc9] bg-[#eafaf0] text-[#0a8a3f]' : 'border-line bg-white text-[#6b6b6b]'}`}><span className="size-2 rounded-full bg-[#00c954]" />Online</button>
              <button type="button" onClick={() => set('online', false)} className={`inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg border text-[12px] font-semibold transition ${!draft.online ? 'border-line bg-[#f2f2f2] text-[#4a4a4a]' : 'border-line bg-white text-[#6b6b6b]'}`}><span className="size-2 rounded-full bg-[#8e8e93]" />Offline</button>
            </div>
          </div>
          <div className="sm:col-span-2"><label className={label}>Quote</label><input value={draft.quote} onChange={(e) => set('quote', e.target.value)} className={input} placeholder="Kalimat singkat yang tampil di profil" /></div>
          <div className="sm:col-span-2"><label className={label}>Bio</label><textarea value={draft.bio} onChange={(e) => set('bio', e.target.value)} className={`${input} h-20 resize-none py-2`} placeholder="Deskripsi singkat" /></div>
          <div className="sm:col-span-2"><label className={label}>Yang dia suka</label><input value={draft.likes} onChange={(e) => set('likes', e.target.value)} className={input} placeholder="Pisahkan dengan koma, mis. 🎬 Drakor, ☕ Kopi" /></div>
          <div className="sm:col-span-2"><label className={label}>Kredit foto</label><input value={draft.credit} onChange={(e) => set('credit', e.target.value)} className={input} placeholder="temenin.com" /></div>

          <div className="sm:col-span-2">
            <label className={label}>Akun login talent</label>
            {existingEmail ? (
              <div className="flex h-10 items-center gap-2 rounded-lg border border-line bg-[#f8f8f8] px-3 text-[12px] text-[#4a4a4a]">
                <Icon n="user" size={13} className="text-[#999]" />{existingEmail}
              </div>
            ) : (
              <>
                <div className="grid gap-2 sm:grid-cols-2">
                  <input value={accountEmail} onChange={(e) => setAccountEmail(e.target.value)} type="email" placeholder="email talent@gmail.com" className={input} />
                  <input value={accountPassword} onChange={(e) => setAccountPassword(e.target.value)} type="password" placeholder="Password minimal 6 karakter" className={input} />
                </div>
                <p className="mt-1 text-[10px] text-[#999]">{initial ? 'Isi untuk membuat akun login talent.' : 'Wajib diisi agar talent bisa login ke portal.'}</p>
              </>
            )}
            {errs.accountEmail && <p className="mt-1 text-[10px] text-brand">{errs.accountEmail}</p>}
            {errs.accountPassword && <p className="mt-1 text-[10px] text-brand">{errs.accountPassword}</p>}
          </div>

          <div className="sm:col-span-2">
            <label className={label}>Paket yang tersedia</label>
            <div className="flex flex-wrap gap-2">
              {PACKAGES.map((p) => {
                const on = draft.packages.includes(p.id)
                return (
                  <button key={p.id} type="button" onClick={() => togglePackage(p.id)} className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-[11px] font-semibold transition ${on ? 'border-brand-line bg-brand-soft text-brand' : 'border-line bg-white text-[#8a8a8a]'}`}>
                    {on && <Icon n="check" size={12} />}
                    {p.label} · Rp {p.perHour.toLocaleString('id-ID')}/jam
                  </button>
                )
              })}
            </div>
            {errs.packages && <p className="mt-1 text-[10px] text-brand">{errs.packages}</p>}
          </div>

          <div className="sm:col-span-2">
            <label className={label}>Foto</label>
            <div className="flex items-center gap-3 rounded-xl border border-line p-3">
              <img src={draft.photo} alt="" className="h-20 w-16 rounded-lg object-cover" />
              <div className="min-w-0 flex-1">
                <label className={`inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-[11px] font-semibold transition ${uploading ? 'cursor-wait opacity-60' : 'cursor-pointer hover:bg-[#f8f8f8]'}`}>
                  <Icon n="plus" size={12} />{uploading ? 'Mengunggah...' : 'Upload foto'}
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => onPhoto(e.target.files?.[0])} />
                </label>
                <input
                  value={draft.photo}
                  onChange={(e) => set('photo', e.target.value)}
                  placeholder="atau tempel URL foto"
                  className="mt-2 h-8 w-full rounded-lg border border-line px-2 text-[11px] outline-none focus:border-brand"
                />
                <p className="mt-1 text-[10px] text-[#999]">JPG/PNG, otomatis diperkecil lalu diupload ke Supabase Storage.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="sticky bottom-0 -mx-5 mt-5 flex gap-2 border-t border-line bg-white px-5 py-3 sm:-mx-6 sm:px-6">
          <Btn type="button" variant="outline" className="h-10 flex-1" onClick={onClose}>Batal</Btn>
          <Btn type="submit" className="h-10 flex-1">{initial ? 'Simpan perubahan' : 'Tambah talent'}</Btn>
        </div>
      </form>
    </Modal>
  )
}

export default function TalentManager() {
  const { toast } = useApp()
  const talents = useTalents()
  const [q, setQ] = useState('')
  const [status, setStatus] = useState<'all' | 'online' | 'offline'>('all')
  const [editing, setEditing] = useState<Talent | 'new' | null>(null)
  const [deleting, setDeleting] = useState<Talent | null>(null)
  const [accounts, setAccounts] = useState<Record<string, string>>({})

  const loadAccounts = async () => {
    const list = await listTalentAccounts()
    setAccounts(Object.fromEntries(list.map((a) => [a.talent_id, a.email])))
  }
  useEffect(() => {
    void loadAccounts()
  }, [])

  const counts = {
    all: talents.length,
    online: talents.filter((t) => t.online).length,
    offline: talents.filter((t) => !t.online).length,
  }

  const list = useMemo(() => {
    const s = q.trim().toLowerCase()
    return talents.filter((t) => {
      if (status === 'online' && !t.online) return false
      if (status === 'offline' && t.online) return false
      return !s || t.name.toLowerCase().includes(s) || t.city.toLowerCase().includes(s)
    })
  }, [talents, q, status])

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-[18px] font-bold">Talent</h2>
          <p className="text-[11px] text-[#6b6b6b]">{talents.length} talent · {talents.filter((t) => t.online).length} online</p>
        </div>
        <div className="flex gap-2">
          <Btn className="h-10 px-4" onClick={() => setEditing('new')}><Icon n="plus" size={14} />Tambah talent</Btn>
        </div>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-[320px]">
          <Icon n="search" size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#999]" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nama atau kota..." className="h-10 w-full rounded-lg border border-line bg-white pl-9 pr-3 text-[12px] outline-none focus:border-brand" />
        </div>
        <div className="inline-flex w-fit gap-1 rounded-lg border border-line bg-white p-1">
          {([['all', 'Semua'], ['online', 'Online'], ['offline', 'Offline']] as const).map(([id, label]) => (
            <button key={id} onClick={() => setStatus(id)} className={`h-8 rounded-md px-3 text-[10px] font-semibold transition ${status === id ? 'bg-brand text-white shadow-sm' : 'text-[#6b6b6b] hover:bg-[#f4f4f4]'}`}>
              {label} <span className={status === id ? 'text-white/70' : 'text-[#a0a0a0]'}>{counts[id]}</span>
            </button>
          ))}
        </div>
      </div>

      {list.length ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((t) => (
            <article key={t.id} className="rounded-xl border border-line bg-white p-3">
              <div className="flex items-start gap-3">
                <img src={t.photo} alt="" className={`h-[74px] w-16 shrink-0 rounded-lg object-cover ${t.online ? '' : 'grayscale'}`} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <b className="block truncate text-[13px]">{t.name}</b>
                      <span className="block truncate text-[10px] text-[#6b6b6b]">{t.city} · {t.age} thn · {t.gender}</span>
                      <span className="block truncate text-[9px] text-[#999]">{accounts[t.id] ? `Akun: ${accounts[t.id]}` : 'Belum ada akun talent'}</span>
                    </div>
                    <button
                      onClick={async () => { try { await talentApi.update(t.id, { online: !t.online }); toast(`${t.name} ${t.online ? 'di-offline-kan' : 'di-online-kan'}`) } catch { toast('Gagal mengubah status') } }}
                      className={`inline-flex h-6 shrink-0 items-center gap-1 rounded-full border px-2 text-[9px] font-semibold transition ${t.online ? 'border-[#b7ebc9] bg-[#eafaf0] text-[#0a8a3f]' : 'border-line bg-[#f2f2f2] text-[#6b6b6b]'}`}
                    >
                      <span className={`size-1.5 rounded-full ${t.online ? 'bg-[#00c954]' : 'bg-[#8e8e93]'}`} />
                      {t.online ? 'Online' : 'Offline'}
                    </button>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {talentPackages(t).map((p) => (
                      <span key={p.id} className="rounded-full bg-brand-soft px-2 py-0.5 text-[9px] font-semibold text-brand">{p.label}</span>
                    ))}
                  </div>
                </div>
              </div>
              <div className="mt-3 flex gap-2 border-t border-line pt-2">
                <button onClick={() => setEditing(t)} className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg border border-line text-[11px] font-semibold text-[#4a4a4a] transition hover:bg-[#f8f8f8]"><Icon n="edit" size={12} />Edit</button>
                <button onClick={() => setDeleting(t)} className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#ffd0d8] text-[11px] font-semibold text-brand transition hover:bg-brand-soft"><Icon n="trash" size={12} />Hapus</button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-line bg-white py-14 text-center">
          <p className="text-[13px] font-semibold">Talent tidak ditemukan</p>
          <p className="mt-1 text-[11px] text-[#6b6b6b]">Coba kata kunci lain atau tambah talent baru.</p>
        </div>
      )}

      {editing && <TalentForm initial={editing === 'new' ? undefined : editing} existingEmail={editing === 'new' ? undefined : accounts[editing.id]} onSaved={() => void loadAccounts()} onClose={() => setEditing(null)} />}

      {deleting && (
        <Modal onClose={() => setDeleting(null)}>
          <div className="p-6 text-center">
            <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-brand-soft text-brand"><Icon n="trash" size={24} /></div>
            <h3 className="mt-4 text-[17px] font-bold">Hapus {deleting.name}?</h3>
            <p className="mt-1 text-[12px] leading-relaxed text-[#6b6b6b]">Talent akan hilang dari website. Talent yang masih punya pesanan tidak bisa dihapus.</p>
            <div className="mt-5 flex gap-2">
              <Btn variant="outline" className="h-10 flex-1" onClick={() => setDeleting(null)}>Batal</Btn>
              <Btn className="h-10 flex-1" onClick={async () => {
                try {
                  await talentApi.remove(deleting.id)
                  toast(`${deleting.name} dihapus`)
                  setDeleting(null)
                  void loadAccounts()
                } catch (err) {
                  const msg = err instanceof Error ? err.message : ''
                  toast(msg.includes('foreign key') ? 'Talent masih punya pesanan, tidak bisa dihapus.' : 'Gagal menghapus talent')
                }
              }}>Hapus</Btn>
            </div>
          </div>
        </Modal>
      )}

    </div>
  )
}
