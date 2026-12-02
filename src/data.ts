export type PackageId = 'chat' | 'call' | 'vc'

export type Talent = {
  id: string
  name: string
  city: string
  age: number
  height: number
  weight: number
  gender: 'Perempuan' | 'Laki-laki'
  packages: PackageId[]
  online: boolean
  isNew?: boolean
  quote: string
  bio: string
  likes: string[]
  photo: string
  credit: string
}

const p = (f: string) => `/assets/talent-${f}.jpg`

export const TALENTS: Talent[] = [
  { id: 'arini', name: 'Arini', city: 'Tegal', age: 20, height: 160, weight: 50, gender: 'Perempuan', online: true, packages: ['chat', 'call', 'vc'], quote: 'Kalo butuh temen. Arini yah', bio: 'Kalo butuh temen. Arini yah', likes: ['🎬 Drakor', '☕ Kopi', '🎵 Karaoke', '🐈 Kucing'], photo: p('4fea4'), credit: 'Ruangberdua.com' },
  { id: 'misa', name: 'Misa', city: 'Lombok', age: 23, height: 153, weight: 55, gender: 'Perempuan', online: true, packages: ['chat', 'call'], isNew: true, quote: 'Hai aku Misa', bio: 'Hai aku Misa, siap dengerin cerita kamu apa aja.', likes: ['🍜 Kulineran', '🎮 Mobile Legends', '🐕 Anjing'], photo: p('d1fe4'), credit: 'Ruangberdua.com' },
  { id: 'salsa', name: 'Salsa', city: 'Bandung', age: 22, height: 165, weight: 52, gender: 'Perempuan', online: true, packages: ['chat', 'call', 'vc'], quote: 'Ngobrol santai, tanpa judgement', bio: 'Ngobrol santai, tanpa judgement. Cerita apa aja boleh.', likes: ['📚 Novel', '🎧 Podcast', '🍵 Matcha'], photo: p('f7738'), credit: 'Ruangberdua.com' },
  { id: 'dimas', name: 'Dimas', city: 'Jakarta', age: 26, height: 178, weight: 70, gender: 'Laki-laki', online: false, packages: ['call', 'vc'], quote: 'Santai aja, gue dengerin', bio: 'Santai aja, gue dengerin. Bisa curhat atau sekadar bahas hal random.', likes: ['⚽ Sepak Bola', '🎸 Gitar', '🎬 Film Action'], photo: p('748c5'), credit: 'Ruangberdua.com' },
  { id: 'rafi', name: 'Rafi', city: 'Lampung', age: 24, height: 175, weight: 66, gender: 'Laki-laki', online: true, packages: ['chat', 'call', 'vc'], quote: 'u can tell me anything, no judgment ✨', bio: 'u can tell me anything, no judgment ✨', likes: ['🎮 Game', '🍕 Pizza', '🎬 Film Horror'], photo: p('9bfd6'), credit: 'Ruangberdua.com' },
  { id: 'nadia', name: 'Nadia', city: 'Tegal', age: 20, height: 160, weight: 50, gender: 'Perempuan', online: true, packages: ['chat'], quote: 'Kalo butuh temen. Nadia yah', bio: 'Selalu ada buat kamu yang butuh teman cerita.', likes: ['🎬 Drakor', '🍰 Dessert', '🎨 Menggambar'], photo: p('86163'), credit: 'Ruangberdua.com' },
  { id: 'arkan', name: 'Arkan', city: 'Bogor', age: 28, height: 160, weight: 55, gender: 'Laki-laki', online: false, packages: ['chat', 'call'], quote: '💌🎧🇬🇧 Good listener · Calm vibes', bio: 'Good listener, calm vibes. Bisa juga ngobrol pakai bahasa Inggris.', likes: ['🎧 Musik', '🇬🇧 English', '🏀 Basket'], photo: p('754e0'), credit: 'Ruangberdua.com' },
  { id: 'balqis', name: 'Balqis', city: 'Makassar', age: 21, height: 152, weight: 46, gender: 'Perempuan', online: true, packages: ['chat', 'vc'], quote: 'Hai Aku Balqis', bio: 'Hai Aku Balqis, yuk ngobrol sambil ngopi virtual.', likes: ['☕ Kopi', '📷 Fotografi', '🌅 Sunset'], photo: p('1bd85'), credit: 'JasaDavin' },
  { id: 'anastasya', name: 'Anastasya', city: 'Lombok', age: 23, height: 153, weight: 55, gender: 'Perempuan', online: true, packages: ['chat', 'call', 'vc'], quote: 'Hai, sini cerita sama aku. Aku siap dengerin semua nya buat kamu❤️', bio: 'Hai, sini cerita sama aku. Aku siap dengerin semua nya buat kamu❤️', likes: ['🍿 Film Horror', '⚽ Sepak Bola', '🐈 Kucing', '🎌 Anime'], photo: p('03362'), credit: 'temenin.com' },
  { id: 'kirana', name: 'Kirana', city: 'Yogyakarta', age: 25, height: 162, weight: 51, gender: 'Perempuan', online: true, packages: ['chat', 'call'], quote: 'Cerita dulu, baru kita cari solusinya', bio: 'Cerita dulu, baru kita cari solusinya bareng-bareng.', likes: ['🎭 Teater', '📚 Buku', '🍵 Teh'], photo: p('4fea4'), credit: 'Ruangberdua.com' },
  { id: 'dewi', name: 'Dewi', city: 'Surabaya', age: 24, height: 168, weight: 54, gender: 'Perempuan', online: false, packages: ['vc'], quote: 'Ngobrol itu obat paling murah', bio: 'Ngobrol itu obat paling murah. Yuk mampir!', likes: ['🚗 Roadtrip', '🍜 Kulineran', '🎵 Indie'], photo: p('f7738'), credit: 'Ruangberdua.com' },
  { id: 'bima', name: 'Bima', city: 'Malang', age: 27, height: 180, weight: 72, gender: 'Laki-laki', online: true, packages: ['call'], quote: 'Temen ngobrol malem, siap 24/7', bio: 'Temen ngobrol malem, siap kapan aja kamu butuh.', likes: ['🌙 Begadang', '🎬 Film', '🏔️ Hiking'], photo: p('748c5'), credit: 'Ruangberdua.com' },
]

export const PACKAGES: { id: PackageId; label: string; perHour: number }[] = [
  { id: 'chat', label: 'Chatting', perHour: 30000 },
  { id: 'call', label: 'Telepon', perHour: 45000 },
  { id: 'vc', label: 'Video Call', perHour: 70000 },
]
export const talentPackages = (t: Talent) => PACKAGES.filter((p) => t.packages.includes(p.id))

export const DURATIONS = [1, 2, 3, 4, 6, 12]
export const ADMIN_FEE = 1000
export const rupiah = (n: number) => 'Rp ' + n.toLocaleString('id-ID')
