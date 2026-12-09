-- Perbaiki trigger: izinkan perubahan role dari SQL Editor / service role
-- (tidak punya auth.uid()), tapi user login biasa tetap diblokir.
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

-- Promosikan akun uji menjadi admin.
update public.profiles
set role = 'admin'
where email = 'temenintest1796799472288@gmail.com';

-- Cek hasilnya.
select email, role
from public.profiles
where email = 'temenintest1796799472288@gmail.com';
