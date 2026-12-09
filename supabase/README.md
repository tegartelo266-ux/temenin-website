# Setup Supabase — Temenin

Project: `https://bqyjbzgzzfgrtiibaczt.supabase.co`

## 1. Jalankan schema

1. Buka **Supabase Dashboard → SQL Editor → New query**.
2. Copy seluruh isi `supabase/schema.sql`.
3. Klik **Run**. Hasil yang diharapkan: **Success. No rows returned**.

Urutan file: `01-profiles.sql` → `02-talents.sql` → `03-orders.sql` → `04-support.sql` → `05-storage-realtime.sql` → `06-grants.sql`.

Schema membuat:

- `profiles` (role user/admin)
- `talents` + seed 12 talent
- `orders` + `order_messages`
- `support_threads` + `support_messages`
- RLS untuk semua tabel
- Bucket Storage `talent-photos`
- Realtime untuk chat CS

## 2. Pengaturan Auth (untuk demo)

**Authentication → Providers → Email**

- Pastikan **Enable Email provider** aktif.
- Matikan **Confirm email** agar daftar langsung bisa masuk tanpa verifikasi email.
  (Untuk produksi, nyalakan kembali.)

**Authentication → URL Configuration**

- Site URL: `https://temenin-website.vercel.app`
- Redirect URLs: `https://temenin-website.vercel.app/**`
- Untuk lokal: `http://localhost:8443/**`

## 3. Jadikan akunmu admin

1. Daftar akun dulu lewat halaman `/#/daftar` di aplikasi.
2. Jalankan di SQL Editor (ganti email):

```sql
update public.profiles
set role = 'admin'
where email = 'emailkamu@gmail.com';
```

3. Login ulang. Menu `/#/admin` akan bisa dipakai.

## 4. Environment variables

Lokal (`.env.local`, sudah dibuat, jangan di-commit):

```
VITE_SUPABASE_URL=https://bqyjbzgzzfgrtiibaczt.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_...
```

Vercel: **Project → Settings → Environment Variables** → tambahkan dua variabel di atas untuk Production, Preview, dan Development.

> **Jangan pernah** memakai `service_role` key di frontend. Yang dipakai hanya publishable/anon key + RLS.

## 5. Login Google

Butuh OAuth Client dari Google Cloud (sekali saja).

**Google Cloud Console** → APIs & Services → Credentials:

1. Isi **OAuth consent screen** (External):
   - App name: **Temenin**
   - User support email + developer contact: emailmu
   - Scopes: `email`, `profile`, `openid`
   - Kalau masih **Testing**, tambahkan email Google yang mau login di **Test users**.
2. **Create credentials → OAuth client ID → Web application**:
   - Authorized JavaScript origins: `https://bqyjbzgzzfgrtiibaczt.supabase.co`
   - **Authorized redirect URI:** `https://bqyjbzgzzfgrtiibaczt.supabase.co/auth/v1/callback`
3. Copy **Client ID** dan **Client Secret**.

**Supabase Dashboard**:

4. **Authentication → Providers → Google** → **Enable**.
5. Paste Client ID + Client Secret → **Save**.
6. **Authentication → URL Configuration**:
   - Site URL: `https://temenin-website.vercel.app`
   - Redirect URLs: `http://localhost:8443/**` dan `https://temenin-website.vercel.app/**`
7. Opsional: jalankan `supabase/07-google-profile-name.sql` agar nama user Google memakai `full_name`.

Setelah itu tombol **“Lanjutkan dengan Google”** di halaman Masuk/Daftar akan mengarah ke Google, lalu kembali ke aplikasi dengan sesi aktif.
