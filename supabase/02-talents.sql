-- Jalankan setelah 01-profiles.sql. Membuat tabel talents + seed 12 talent.

-- 2. Talent
-- ------------------------------------------------------------
create table if not exists public.talents (
  id text primary key,
  name text not null,
  city text not null,
  gender text not null check (gender in ('Perempuan', 'Laki-laki')),
  age int not null check (age between 17 and 80),
  height int not null,
  weight int not null,
  online boolean not null default true,
  packages text[] not null default array['chat', 'call', 'vc'],
  quote text not null default '',
  bio text not null default '',
  likes text[] not null default '{}',
  photo text not null default '',
  credit text not null default 'temenin.com',
  is_new boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.talents enable row level security;

drop policy if exists "talents_public_read" on public.talents;
create policy "talents_public_read" on public.talents
  for select to anon, authenticated
  using (true);

drop policy if exists "talents_admin_write" on public.talents;
create policy "talents_admin_write" on public.talents
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists talents_touch on public.talents;
create trigger talents_touch
  before update on public.talents
  for each row execute function public.touch_updated_at();

-- Seed 12 talent contoh (foto memakai aset publik yang sudah ada di website).
insert into public.talents
  (id, name, city, gender, age, height, weight, online, packages, quote, bio, likes, photo, credit, is_new)
values
  ('arini', 'Arini', 'Tegal', 'Perempuan', 20, 160, 50, true,
   array['chat', 'call', 'vc'], 'Kalo butuh temen. Arini yah', 'Kalo butuh temen. Arini yah',
   array['🎬 Drakor', '☕ Kopi', '🎵 Karaoke', '🐈 Kucing'], '/assets/talent-4fea4.jpg', 'Ruangberdua.com', false),
  ('misa', 'Misa', 'Lombok', 'Perempuan', 23, 153, 55, true,
   array['chat', 'call'], 'Hai aku Misa', 'Hai aku Misa, siap dengerin cerita kamu apa aja.',
   array['🍜 Kulineran', '🎮 Mobile Legends', '🐕 Anjing'], '/assets/talent-d1fe4.jpg', 'Ruangberdua.com', true),
  ('salsa', 'Salsa', 'Bandung', 'Perempuan', 22, 165, 52, true,
   array['chat', 'call', 'vc'], 'Ngobrol santai, tanpa judgement', 'Ngobrol santai, tanpa judgement. Cerita apa aja boleh.',
   array['📚 Novel', '🎧 Podcast', '🍵 Matcha'], '/assets/talent-f7738.jpg', 'Ruangberdua.com', false),
  ('dimas', 'Dimas', 'Jakarta', 'Laki-laki', 26, 178, 70, false,
   array['call', 'vc'], 'Santai aja, gue dengerin', 'Santai aja, gue dengerin. Bisa curhat atau sekadar bahas hal random.',
   array['⚽ Sepak Bola', '🎸 Gitar', '🎬 Film Action'], '/assets/talent-748c5.jpg', 'Ruangberdua.com', false),
  ('rafi', 'Rafi', 'Lampung', 'Laki-laki', 24, 175, 66, true,
   array['chat', 'call', 'vc'], 'u can tell me anything, no judgment ✨', 'u can tell me anything, no judgment ✨',
   array['🎮 Game', '🍕 Pizza', '🎬 Film Horror'], '/assets/talent-9bfd6.jpg', 'Ruangberdua.com', false),
  ('nadia', 'Nadia', 'Tegal', 'Perempuan', 20, 160, 50, true,
   array['chat'], 'Kalo butuh temen. Nadia yah', 'Selalu ada buat kamu yang butuh teman cerita.',
   array['🎬 Drakor', '🍰 Dessert', '🎨 Menggambar'], '/assets/talent-86163.jpg', 'Ruangberdua.com', false),
  ('arkan', 'Arkan', 'Bogor', 'Laki-laki', 28, 160, 55, false,
   array['chat', 'call'], '💌🎧🇬🇧 Good listener · Calm vibes', 'Good listener, calm vibes. Bisa juga ngobrol pakai bahasa Inggris.',
   array['🎧 Musik', '🇬🇧 English', '🏀 Basket'], '/assets/talent-754e0.jpg', 'Ruangberdua.com', false),
  ('balqis', 'Balqis', 'Makassar', 'Perempuan', 21, 152, 46, true,
   array['chat', 'vc'], 'Hai Aku Balqis', 'Hai Aku Balqis, yuk ngobrol sambil ngopi virtual.',
   array['☕ Kopi', '📷 Fotografi', '🌅 Sunset'], '/assets/talent-1bd85.jpg', 'JasaDavin', false),
  ('anastasya', 'Anastasya', 'Lombok', 'Perempuan', 23, 153, 55, true,
   array['chat', 'call', 'vc'], 'Hai, sini cerita sama aku. Aku siap dengerin semua nya buat kamu❤️', 'Hai, sini cerita sama aku. Aku siap dengerin semua nya buat kamu❤️',
   array['🍿 Film Horror', '⚽ Sepak Bola', '🐈 Kucing', '🎌 Anime'], '/assets/talent-03362.jpg', 'temenin.com', false),
  ('kirana', 'Kirana', 'Yogyakarta', 'Perempuan', 25, 162, 51, true,
   array['chat', 'call'], 'Cerita dulu, baru kita cari solusinya', 'Cerita dulu, baru kita cari solusinya bareng-bareng.',
   array['🎭 Teater', '📚 Buku', '🍵 Teh'], '/assets/talent-4fea4.jpg', 'Ruangberdua.com', false),
  ('dewi', 'Dewi', 'Surabaya', 'Perempuan', 24, 168, 54, false,
   array['vc'], 'Ngobrol itu obat paling murah', 'Ngobrol itu obat paling murah. Yuk mampir!',
   array['🚗 Roadtrip', '🍜 Kulineran', '🎵 Indie'], '/assets/talent-f7738.jpg', 'Ruangberdua.com', false),
  ('bima', 'Bima', 'Malang', 'Laki-laki', 27, 180, 72, true,
   array['call'], 'Temen ngobrol malem, siap 24/7', 'Temen ngobrol malem, siap kapan aja kamu butuh.',
   array['🌙 Begadang', '🎬 Film', '🏔️ Hiking'], '/assets/talent-748c5.jpg', 'Ruangberdua.com', false)
on conflict (id) do nothing;

-- ------------------------------------------------------------
