-- Jalankan setelah 02-talents.sql. Membuat orders + order_messages.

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
