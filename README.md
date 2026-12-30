# MyPS Console Rental

Aplikasi web untuk sewa konsol game (PS5, PS4, Xbox Series X/S, Nintendo Switch, dan paket Smart TV) yang dibangun pakai Next.js 15 App Router, TypeScript, Tailwind CSS, Prisma 6, PostgreSQL, dan NextAuth v5.

Repo: `https://github.com/KhoirulFazri/my-ps.git`
Live demo: https://my-ps-ten.vercel.app

## Fitur

### Halaman Pengguna
- **Beranda (`/`)**: Carousel unit, form cek jadwal cepat (antar atau ambil di store), katalog dengan stok aktif, kode promo yang bisa langsung disalin, ulasan, dan FAQ.
- **Katalog (`/catalog`)**: Filter per platform (`PlayStation`, `Xbox`, `Nintendo`, `Paket & Aksesori`), cari nama konsol atau judul game, plus pop-up rincian spek dan game yang sudah terinstall.
- **Checkout (`/order`)**: Pilih unit dan jumlah sesuai stok tersisa, pilih antar atau pickup, hitung otomatis durasi dan biaya (subtotal, diskon promo, ongkir, biaya admin 1%), pilih metode bayar (`QRIS`, `Transfer Bank`, `E-Wallet`, `Tunai/COD`), dan jenis jaminan (`KTP`, `SIM`, `KTM`, `KK`, `Paspor`).
- **Invoice (`/invoice/[bookingCode]`)**: Halaman ringkasan pesanan siap cetak (`@media print`) lengkap dengan tombol konfirmasi ke WhatsApp (`wa.me`) dan opsi webhook gateway.
- **Lacak Pesanan (`/track`)**: Cek status pesanan lewat kode booking (`MYPS-YYYYMMDD-XXXX`). Untuk pengunjung tanpa login, nomor HP dan alamat otomatis disamarkan.
- **Akun & Riwayat (`/login`, `/register`, `/profile`, `/profile/history`)**: Daftar dan masuk pakai email/password (`bcryptjs`) atau Google OAuth jika dikonfigurasi. Pengguna bisa ubah profil, batalkan pesanan yang belum dibayar, dan tulis ulasan setelah sewa selesai.

### Admin Panel (`/admin/*`)
- **Dashboard (`/admin/dashboard`)**: Ringkasan pendapatan lunas, jumlah pesanan aktif, sisa unit di gudang, pembagian omzet per platform, peringatan stok tipis, dan daftar transaksi terbaru.
- **Konsol & Stok (`/admin/ps`)**: Tambah, edit, arsipkan unit konsol, dan atur stok langsung pakai tombol `-` atau `+`.
- **Transaksi (`/admin/transactions`)**: Filter status atau metode ambil, ubah alur pesanan (`PENDING` -> `CONFIRMED` -> `IN_DELIVERY` -> `ACTIVE` -> `COMPLETED` / `CANCELLED` / `REJECTED`). Stok berkurang saat booking dibuat dan otomatis balik ke katalog kalau pesanan selesai, dibatalkan, atau ditolak.
- **Kode Promo (`/admin/promos`)**: Kelola kode diskon persen atau nominal tetap, batas minimal order, dan kuota pemakaian.
- **Pengguna (`/admin/users`)**: Cari akun terdaftar, lihat total pesanan tiap akun, ubah role (`USER` / `ADMIN`), atau hapus akun.

## Tech Stack

| Layer | Teknologi |
| --- | --- |
| Framework | Next.js 15 (App Router) + React 19 + TypeScript 5.8 |
| Styling & UI | Tailwind CSS 3.4 + Lucide Icons |
| Database & ORM | PostgreSQL 16 (Docker Compose / Neon) + Prisma 6 |
| Autentikasi | NextAuth v5 (Credentials `bcryptjs` + Optional Google OAuth) |
| Validasi | Zod |
| Pengujian | Vitest (Unit & API Route Tests) |

## Struktur Repositori

```text
my-ps/
├── docker-compose.yml       # PostgreSQL 16 lokal (port 5433)
├── DB/
│   └── DB.sql               # DDL PostgreSQL setara dengan Prisma schema
├── Design/                  # Mockup UI awal
├── Diagram/                 # Use Case, Activity, & Sequence Diagram
├── Perancangan Database/    # Dokumentasi ERD
├── pspec/                   # Dokumen PSPEC IPPL
└── source-code/             # Aplikasi Next.js (TypeScript)
    ├── prisma/
    │   ├── schema.prisma    # Schema database Prisma
    │   └── seed.ts          # Data awal: akun demo, 8 konsol, 3 promo, transaksi, ulasan
    ├── src/
    │   ├── app/             # Halaman Customer, Admin, & REST API
    │   ├── components/      # Komponen UI, Home, Order, Profile, Admin
    │   ├── lib/             # Prisma client, pricing, state machine, WhatsApp, Zod
    │   ├── auth.ts          # Setup NextAuth v5
    │   └── middleware.ts    # Guard route /admin & /profile
    └── tests/               # Unit & API route tests (Vitest)
```

## Menjalankan di Lokal

### 1. Clone repo
```bash
git clone https://github.com/KhoirulFazri/my-ps.git
cd my-ps
```

### 2. Nyalakan PostgreSQL lewat Docker Compose
```bash
docker compose up -d
```
Container jalan di port `5433` supaya tidak bentrok kalau di laptop sudah ada PostgreSQL lokal di `5432`.

### 3. Install dependensi dan siapkan `.env`
```bash
cd source-code
cp .env.example .env
npm install
```

### 4. Push schema dan isi data demo
```bash
npm run db:setup
```
Script ini menjalankan `prisma db push` lalu `tsx prisma/seed.ts`.

### 5. Jalankan dev server
```bash
npm run dev
```
Buka [http://localhost:3000](http://localhost:3000).

## Akun Demo

| Role | Email | Password |
| --- | --- | --- |
| **Admin** | `admin@myps.id` | `admin123` |
| **User** | `gamer@myps.id` | `user1234` |

Kode promo yang aktif setelah seed: `MYPS10`, `WEEKEND25K`, `NEWGAMER`.

## Perintah Test & Build

Jalankan di dalam folder `source-code/`:

```bash
npm run test       # Vitest unit & API tests
npm run typecheck  # Cek tipe TypeScript
npm run lint       # Cek ESLint
npm run build      # Build produksi Next.js
```

## Daftar REST API

| Method | Endpoint | Akses | Fungsi |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Publik | Daftar akun baru (bcrypt) |
| `GET/POST` | `/api/auth/[...nextauth]` | Publik | Login & session NextAuth v5 |
| `GET/PATCH` | `/api/profile` | Auth | Ambil profil, rekap pesanan, dan ganti password |
| `GET/POST` | `/api/consoles` | Publik / Admin | List konsol & tambah unit baru |
| `GET/PATCH/DELETE` | `/api/consoles/[id]` | Publik / Admin | Detail, edit, ubah stok, atau arsipkan konsol |
| `GET/POST` | `/api/transactions` | Auth / Publik | Riwayat transaksi & buat booking baru (decrement stok atomik) |
| `GET/PATCH/DELETE` | `/api/transactions/[code]` | Publik / Owner / Admin | Lacak kode booking, batalkan, atau update status oleh admin |
| `GET/POST` | `/api/promos` | Publik / Admin | List promo aktif & buat kode promo |
| `POST` | `/api/promos/validate` | Publik | Cek validitas kode promo dan nominal diskon |
| `GET/POST` | `/api/reviews` | Publik | List ulasan & kirim ulasan baru |
| `GET` | `/api/users` | Admin | List pengguna dan jumlah pesanannya |
| `PATCH/DELETE` | `/api/users/[id]` | Admin | Ganti role atau hapus akun |
| `GET` | `/api/admin/stats` | Admin | Data KPI dan omzet untuk dashboard admin |
| `GET` | `/api/health` | Publik | Cek koneksi server & PostgreSQL |
