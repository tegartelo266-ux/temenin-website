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
