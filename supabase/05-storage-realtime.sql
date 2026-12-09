-- Jalankan terakhir. Mengaktifkan realtime + bucket Storage foto talent.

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

-- ============================================================
-- Setelah kamu daftar akun di aplikasi, jadikan dirimu admin:
--   update public.profiles set role = 'admin' where email = 'emailkamu@gmail.com';
-- ============================================================
