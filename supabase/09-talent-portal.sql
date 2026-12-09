-- Portal talent: role talent, akun talent, akses order/chat, data user.

-- 1) Izinkan role 'talent'
do $$
declare c_name text;
begin
  select conname into c_name
  from pg_constraint
  where conrelid = 'public.profiles'::regclass
    and contype = 'c'
    and pg_get_constraintdef(oid) like '%role%';
  if c_name is not null then
    execute format('alter table public.profiles drop constraint %I', c_name);
  end if;
end $$;

alter table public.profiles
  add constraint profiles_role_check check (role in ('user', 'admin', 'talent'));

-- 2) Tabel akun talent (menyimpan email login + link ke auth user)
create table if not exists public.talent_accounts (
  talent_id text primary key references public.talents (id) on delete cascade,
  user_id uuid unique not null references auth.users (id) on delete cascade,
  email text not null unique,
  created_at timestamptz not null default now()
);

alter table public.talent_accounts enable row level security;

drop policy if exists "talent_accounts_admin_all" on public.talent_accounts;
create policy "talent_accounts_admin_all" on public.talent_accounts
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "talent_accounts_self_read" on public.talent_accounts;
create policy "talent_accounts_self_read" on public.talent_accounts
  for select to authenticated
  using (user_id = auth.uid());

grant select, insert, update, delete on public.talent_accounts to authenticated;

-- 3) Talent bisa melihat order miliknya
drop policy if exists "orders_talent_select" on public.orders;
create policy "orders_talent_select" on public.orders
  for select to authenticated
  using (exists (
    select 1 from public.talent_accounts ta
    where ta.talent_id = orders.talent_id and ta.user_id = auth.uid()
  ));

-- 4) Talent bisa membaca & mengirim pesan di order miliknya
drop policy if exists "order_messages_talent_select" on public.order_messages;
create policy "order_messages_talent_select" on public.order_messages
  for select to authenticated
  using (exists (
    select 1 from public.orders o
    join public.talent_accounts ta on ta.talent_id = o.talent_id
    where o.id = order_messages.order_id and ta.user_id = auth.uid()
  ));

drop policy if exists "order_messages_talent_insert" on public.order_messages;
create policy "order_messages_talent_insert" on public.order_messages
  for insert to authenticated
  with check (sender = 'talent' and exists (
    select 1 from public.orders o
    join public.talent_accounts ta on ta.talent_id = o.talent_id
    where o.id = order_messages.order_id and ta.user_id = auth.uid()
  ));

-- 5) Talent bisa melihat profil user yang order ke dia
drop policy if exists "profiles_talent_read_clients" on public.profiles;
create policy "profiles_talent_read_clients" on public.profiles
  for select to authenticated
  using (exists (
    select 1 from public.orders o
    join public.talent_accounts ta on ta.talent_id = o.talent_id
    where o.user_id = profiles.id and ta.user_id = auth.uid()
  ));

-- Cek
select column_name, data_type
from information_schema.columns
where table_schema = 'public' and table_name = 'talent_accounts';
