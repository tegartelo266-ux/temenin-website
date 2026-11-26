# Temenin — Prototype Website

Prototype website untuk mencari dan memesan **talent teman ngobrol**: chatting, telepon, atau video call. Dibuat sebagai prototipe UI/UX dengan alur pemesanan dan pembayaran yang disimulasikan.

**Demo:** https://temenin-website.vercel.app

## Fitur

- **Pilih talent** — daftar talent dengan filter nama, gender, kota, dan usia.
- **Profil talent** — detail foto, kota, usia, tinggi/berat, dan minat.
- **Order** — pilih paket (Chatting / Telepon / Video Call), durasi, dan jam mulai; ringkasan biaya otomatis.
- **Pembayaran QRIS** — halaman pembayaran dengan simulasi QR dan batas waktu 15 menit.
- **Chat** — ruang chat dengan talent, indikator sisa waktu sesi, dan simulasi panggilan.
- **Autentikasi** — daftar/masuk sederhana (data disimpan di `localStorage`).
- **Responsif** — layout dioptimalkan untuk ponsel, tablet, dan desktop.

## Teknologi

- React 19 + TypeScript
- Vite 8
- Tailwind CSS v4
- pnpm

## Menjalankan secara lokal

Prasyarat: Node.js 22+ dan pnpm.

```bash
pnpm install
pnpm dev
```

Buka [http://localhost:8443](http://localhost:8443).

Perintah lain:

```bash
pnpm build     # build produksi
pnpm preview   # pratinjau hasil build
pnpm format    # format kode dengan oxfmt
```

## Struktur proyek

```
src/
  App.tsx              # routing & layout utama
  components/
    Layout.tsx         # header, footer, widget chat admin
    TalentModal.tsx    # modal profil talent
    ui.tsx             # ikon, modal, tombol
  pages/
    Home.tsx           # beranda & filter talent
    Order.tsx          # form pemesanan
    Pay.tsx            # pembayaran QRIS (simulasi)
    Chat.tsx           # ruang chat
    Auth.tsx           # masuk & daftar
    Info.tsx           # layanan, promo, blog
  data.ts              # data talent & paket
  store.ts             # auth & order (localStorage)
public/assets/         # gambar talent & ikon sosial media
```

## Catatan

Ini adalah prototipe. Pembayaran QRIS dan balasan chat **disimulasikan**; tidak ada transaksi atau koneksi ke layanan pembayaran sungguhan. Semua data pengguna dan pesanan disimpan di `localStorage` browser.
