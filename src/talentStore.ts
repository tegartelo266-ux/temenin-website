import { useEffect, useSyncExternalStore } from 'react'
import { supabase } from './lib/supabase'
import type { PackageId, Talent } from './data'

type TalentRow = {
  id: string
  name: string
  city: string
  gender: 'Perempuan' | 'Laki-laki'
  age: number
  height: number
  weight: number
  online: boolean
  packages: PackageId[]
  quote: string
  bio: string
  likes: string[]
  photo: string
  credit: string
  is_new: boolean
}

const fromRow = (r: TalentRow): Talent => ({
  id: r.id,
  name: r.name,
  city: r.city,
  gender: r.gender,
  age: r.age,
  height: r.height,
  weight: r.weight,
  online: r.online,
  packages: r.packages ?? [],
  quote: r.quote,
  bio: r.bio,
  likes: r.likes ?? [],
  photo: r.photo,
  credit: r.credit,
  isNew: r.is_new,
})

let cache: Talent[] = []
let status: 'idle' | 'loading' | 'ready' = 'idle'
let pending: Promise<void> | null = null
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

async function fetchTalents(force = false) {
  if (!force && status === 'ready') return
  if (pending) return pending
  status = 'loading'
  pending = (async () => {
    const { data, error } = await supabase.from('talents').select('*').order('name')
    if (error) console.error('[talents]', error.message)
    cache = error ? [] : ((data as TalentRow[] | null) ?? []).map(fromRow)
    status = 'ready'
    pending = null
    emit()
  })()
  return pending
}

export function useTalents() {
  const list = useSyncExternalStore(
    (fn) => {
      listeners.add(fn)
      return () => {
        listeners.delete(fn)
      }
    },
    () => cache,
    () => cache,
  )
  useEffect(() => {
    void fetchTalents()
  }, [])
  return list
}

const slug = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'talent'

function toRow(t: Partial<Talent>) {
  const row: Record<string, unknown> = {}
  const map: Record<string, string> = {
    name: 'name',
    city: 'city',
    gender: 'gender',
    age: 'age',
    height: 'height',
    weight: 'weight',
    online: 'online',
    packages: 'packages',
    quote: 'quote',
    bio: 'bio',
    likes: 'likes',
    photo: 'photo',
    credit: 'credit',
    isNew: 'is_new',
  }
  for (const [key, value] of Object.entries(t)) {
    const col = map[key]
    if (col && value !== undefined) row[col] = value
  }
  return row
}

async function resizeBlob(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, 600 / bitmap.width, 750 / bitmap.height)
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(bitmap.width * scale))
  canvas.height = Math.max(1, Math.round(bitmap.height * scale))
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas tidak tersedia')
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('gagal memproses gambar'))), 'image/jpeg', 0.82),
  )
}

export const talentApi = {
  refresh: () => fetchTalents(true),
  async create(input: Omit<Talent, 'id'>) {
    const base = slug(input.name)
    let id = base
    let i = 2
    while (cache.some((t) => t.id === id)) id = `${base}-${i++}`
    const { error } = await supabase.from('talents').insert({ id, ...toRow(input) })
    if (error) throw new Error(error.message)
    await fetchTalents(true)
    return id
  },
  async update(id: string, patch: Partial<Talent>) {
    const { error } = await supabase.from('talents').update(toRow(patch)).eq('id', id)
    if (error) throw new Error(error.message)
    await fetchTalents(true)
  },
  async remove(id: string) {
    const { error } = await supabase.from('talents').delete().eq('id', id)
    if (error) throw new Error(error.message)
    await fetchTalents(true)
  },
  async uploadPhoto(file: File): Promise<string> {
    const blob = await resizeBlob(file)
    const path = `${crypto.randomUUID()}.jpg`
    const { error } = await supabase.storage.from('talent-photos').upload(path, blob, { contentType: 'image/jpeg', upsert: true })
    if (error) throw new Error(error.message)
    const { data } = supabase.storage.from('talent-photos').getPublicUrl(path)
    return data.publicUrl
  },
}
