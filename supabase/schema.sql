-- ============================================================
-- Temenin — Supabase schema
-- Jalankan seluruh file ini di Supabase Dashboard → SQL Editor.
-- Aman dijalankan ulang (idempotent) untuk tabel/policy/seed.
-- ============================================================

create extension if not exists pgcrypto;

-- ------------------------------------------------------------
-- 1. Profil user (role user/admin)
-- ------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  name text,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Cegah user biasa mengubah role-nya sendiri menjadi admin.
create or replace function public.prevent_role_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role
     and auth.uid() is not null
     and not public.is_admin() then
    raise exception 'Hanya admin yang boleh mengubah role';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_role_guard on public.profiles;
create trigger profiles_role_guard
  before update on public.profiles
  for each row execute function public.prevent_role_change();

drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin" on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

drop policy if exists "profiles_admin_update" on public.profiles;
create policy "profiles_admin_update" on public.profiles
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ------------------------------------------------------------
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
-- 3. Order
-- ------------------------------------------------------------
create table if not exists public.orders (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  talent_id text not null references public.talents (id) on delete restrict,
  package text not null check (package in ('chat', 'call', 'vc')),
  duration int not null check (duration between 1 and 24),
  start_time text not null,
  note text default '',
  total int not null,
  status text not null default 'pending' check (status in ('pending', 'paid', 'completed', 'cancelled')),
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

create index if not exists orders_user_idx on public.orders (user_id);
create index if not exists orders_talent_idx on public.orders (talent_id);
create index if not exists orders_status_idx on public.orders (status);

alter table public.orders enable row level security;

drop policy if exists "orders_select" on public.orders;
create policy "orders_select" on public.orders
  for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists "orders_insert" on public.orders;
create policy "orders_insert" on public.orders
  for insert to authenticated
  with check (user_id = auth.uid());

drop policy if exists "orders_update" on public.orders;
create policy "orders_update" on public.orders
  for update to authenticated
  using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

drop policy if exists "orders_admin_delete" on public.orders;
create policy "orders_admin_delete" on public.orders
  for delete to authenticated
  using (public.is_admin());

-- Pesan di dalam sesi chat talent.
create table if not exists public.order_messages (
  id uuid primary key default gen_random_uuid(),
  order_id text not null references public.orders (id) on delete cascade,
  sender text not null check (sender in ('user', 'talent')),
  text text not null,
  created_at timestamptz not null default now()
);

create index if not exists order_messages_order_idx on public.order_messages (order_id);
alter table public.order_messages enable row level security;

drop policy if exists "order_messages_select" on public.order_messages;
create policy "order_messages_select" on public.order_messages
  for select to authenticated
  using (exists (
    select 1 from public.orders o
    where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())
  ));

drop policy if exists "order_messages_insert" on public.order_messages;
create policy "order_messages_insert" on public.order_messages
  for insert to authenticated
  with check (exists (
    select 1 from public.orders o
    where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())
  ));

-- ------------------------------------------------------------
-- 4. Chat CS (support)
-- ------------------------------------------------------------
create table if not exists public.support_threads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null default 'Pengunjung',
  email text,
  admin_read_at timestamptz not null default 'epoch',
  user_read_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists support_threads_user_idx on public.support_threads (user_id);
create index if not exists support_threads_updated_idx on public.support_threads (updated_at desc);

alter table public.support_threads enable row level security;

drop policy if exists "support_threads_select" on public.support_threads;
create policy "support_threads_select" on public.support_threads
  for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists "support_threads_insert" on public.support_threads;
create policy "support_threads_insert" on public.support_threads
  for insert to authenticated
  with check (user_id = auth.uid());

drop policy if exists "support_threads_update" on public.support_threads;
create policy "support_threads_update" on public.support_threads
  for update to authenticated
  using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

create table if not exists public.support_messages (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references public.support_threads (id) on delete cascade,
  sender text not null check (sender in ('user', 'admin')),
  text text not null,
  created_at timestamptz not null default now()
);

create index if not exists support_messages_thread_idx on public.support_messages (thread_id, created_at);

alter table public.support_messages enable row level security;

drop policy if exists "support_messages_select" on public.support_messages;
create policy "support_messages_select" on public.support_messages
  for select to authenticated
  using (public.is_admin() or exists (
    select 1 from public.support_threads t
    where t.id = thread_id and t.user_id = auth.uid()
  ));

drop policy if exists "support_messages_insert" on public.support_messages;
create policy "support_messages_insert" on public.support_messages
  for insert to authenticated
  with check (public.is_admin() or (
    sender = 'user' and exists (
      select 1 from public.support_threads t
      where t.id = thread_id and t.user_id = auth.uid()
    )
  ));

create or replace function public.bump_support_thread()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.support_threads set updated_at = now() where id = new.thread_id;
  return new;
end;
$$;

drop trigger if exists support_messages_bump on public.support_messages;
create trigger support_messages_bump
  after insert on public.support_messages
  for each row execute function public.bump_support_thread();

-- ------------------------------------------------------------
-- 5. Realtime untuk chat CS
-- ------------------------------------------------------------
do $$
begin
  begin
    alter publication supabase_realtime add table public.support_messages;
  exception when others then null;
  end;
  begin
    alter publication supabase_realtime add table public.support_threads;
  exception when others then null;
  end;
end $$;

-- ------------------------------------------------------------
-- 6. Storage foto talent
-- ------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('talent-photos', 'talent-photos', true)
on conflict (id) do nothing;

drop policy if exists "talent_photos_public_read" on storage.objects;
create policy "talent_photos_public_read" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'talent-photos');

drop policy if exists "talent_photos_admin_insert" on storage.objects;
create policy "talent_photos_admin_insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'talent-photos' and public.is_admin());

drop policy if exists "talent_photos_admin_update" on storage.objects;
create policy "talent_photos_admin_update" on storage.objects
  for update to authenticated
  using (bucket_id = 'talent-photos' and public.is_admin())
  with check (bucket_id = 'talent-photos' and public.is_admin());

drop policy if exists "talent_photos_admin_delete" on storage.objects;
create policy "talent_photos_admin_delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'talent-photos' and public.is_admin());

-- Jalankan TERAKHIR setelah 01–05.
-- Memberi izin tabel ke role anon/authenticated.
-- RLS tetap yang membatasi baris; GRANT hanya membuka akses ke tabelnya.

grant usage on schema public to anon, authenticated;

-- profiles: hanya user login yang boleh membaca/mengubah (RLS membatasi barisnya)
grant select, update on public.profiles to authenticated;

-- talents: publik boleh membaca; admin (authenticated + RLS) boleh menulis
grant select on public.talents to anon, authenticated;
grant insert, update, delete on public.talents to authenticated;

-- orders
grant select, insert, update, delete on public.orders to authenticated;

-- pesan chat talent
grant select, insert on public.order_messages to authenticated;

-- chat CS
grant select, insert, update on public.support_threads to authenticated;
grant select, insert on public.support_messages to authenticated;

-- fungsi yang dipanggil di policy
grant execute on function public.is_admin() to anon, authenticated;

-- ============================================================
-- Setelah kamu daftar akun di aplikasi, jadikan dirimu admin:
--   update public.profiles set role = 'admin' where email = 'emailkamu@gmail.com';
-- ============================================================
