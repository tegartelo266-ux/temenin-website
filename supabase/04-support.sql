-- Jalankan setelah 03-orders.sql. Membuat support_threads + support_messages.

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
