# MyPS Console Rental - Full-Stack Web Application (v2.0)

Platform pemesanan dan manajemen rental konsol game (**PlayStation 5, PS4, Xbox Series X/S, Nintendo Switch, dan Paket TV**) berbasis **Next.js 15 (App Router), TypeScript, Tailwind CSS, Prisma 6, PostgreSQL, dan NextAuth v5**.

> Repo: `https://github.com/KhoirulFazri/my-ps.git`

---

## Fitur Utama

### Storefront & Alur Pelanggan
- **Landing Page Modern**: Hero carousel interaktif, widget cek & pesan cepat (Antar / Ambil), katalog konsol real-time, banner kode promo siap salin, keunggulan MyPS, panduan 4 langkah, ulasan pelanggan dinamis, dan FAQ.
- **Katalog Konsol (`/catalog`)**: Filter platform (`PlayStation`, `Xbox`, `Nintendo`, `Paket & Aksesori`), pencarian nama konsol atau judul game, serta modal detail spesifikasi & daftar game terinstall.
- **Checkout & Pemesanan (`/order`)**: Pilihan unit & jumlah sesuai stok real-time, mode **Antar ke Lokasi** atau **Ambil di Store**, kalkulasi durasi & harga transparan (subtotal, promo, ongkir, biaya admin 1%), kanal pembayaran (`QRIS`, `Transfer Bank`, `E-Wallet`, `COD/Tunai`), dan pemilihan identitas jaminan (`KTP`, `SIM`, `KTM`, `KK`, `Paspor`).
- **Invoice & Konfirmasi WhatsApp (`/invoice/[bookingCode]`)**: Halaman konfirmasi siap cetak/PDF (`@media print`), instruksi pembayaran, dan tombol **Konfirmasi via WhatsApp** (`wa.me` otomatis dengan ringkasan pesanan) serta dukungan opsional webhook gateway.
- **Lacak Pesanan (`/track`)**: Pelacakan status 5 tahap menggunakan kode booking (`MYPS-YYYYMMDD-XXXX`) dengan masking privasi untuk tamu.
- **Autentikasi & Dashboard Pengguna (`/login`, `/register`, `/profile`, `/profile/history`)**: Registrasi & login email/password (bcrypt) + opsi Google OAuth, ringkasan status pesanan, edit profil/password, pembatalan pesanan belum dibayar, serta penulisan ulasan untuk pesanan selesai.

### Admin Panel (`/admin/*`)
- **Dashboard Analytics (`/admin/dashboard`)**: KPI pendapatan terverifikasi, pesanan aktif/pending, stok unit siap sewa, grafik pendapatan per platform, peringatan stok menipis, dan transaksi terbaru.
- **Manajemen Konsol & Stok (`/admin/ps`)**: CRUD katalog konsol lengkap (spesifikasi, daftar game, harga/hari, featured, status aktif/arsip) serta tombol adjust stok instan (`-` / `+`).
- **Manajemen Transaksi (`/admin/transactions`)**: Pencarian & filter multi-kriteria, workflow status tervalidasi (`PENDING` → `CONFIRMED` → `IN_DELIVERY` → `ACTIVE` → `COMPLETED` / `CANCELLED` / `REJECTED`) dengan **pengurangan & pengembalian stok atomik**, update status bayar, dan tombol follow-up WhatsApp ke penyewa.
- **Manajemen Kode Promo (`/admin/promos`)**: Buat, aktifkan/nonaktifkan, dan hapus voucher diskon persentase atau nominal tetap beserta batas kuota.
- **Manajemen Pengguna (`/admin/users`)**: Pencarian akun, statistik pesanan per user, pengaturan role (`USER` / `ADMIN`), dan hapus akun terproteksi.

---

## Tech Stack

| Layer | Teknologi |
| --- | --- |
| Framework | Next.js 15 (App Router) + React 19 + TypeScript 5.8 |
| Styling & UI | Tailwind CSS 3.4 + Lucide Icons |
| Database & ORM | PostgreSQL 16 (Docker Compose) + Prisma 6 |
| Autentikasi | NextAuth v5 (Credentials `bcryptjs` + Optional Google OAuth) |
| Validasi | Zod |
| Pengujian | Vitest (Unit & API Route Tests) |

---

## Struktur Repositori

```text
my-ps/
├── docker-compose.yml       # PostgreSQL 16 container untuk pengembangan lokal
├── DB/
│   └── DB.sql               # DDL PostgreSQL sinkron dengan Prisma schema
├── Design/                  # Mockup desain UI awal
├── Diagram/                 # Use Case, Activity, & Sequence Diagram
├── Perancangan Database/    # Dokumentasi ERD
├── pspec/                   # Dokumen PSPEC IPPL
└── source-code/             # Aplikasi Web Next.js (TypeScript)
    ├── prisma/
    │   ├── schema.prisma    # Schema Prisma lengkap
    │   └── seed.ts          # Seed akun demo, 8 konsol, 3 promo, transaksi & ulasan
    ├── src/
    │   ├── app/             # Pages (Customer, Admin) & REST API Routes
    │   ├── components/      # Komponen modular UI, Home, Order, Profile, Admin
    │   ├── lib/             # Prisma client, pricing, state machine, WhatsApp, Zod
    │   ├── auth.ts          # Konfigurasi NextAuth v5
    │   └── middleware.ts    # Proteksi route /admin & /profile
    └── tests/               # Automated unit & API route tests (Vitest)
```

---

## Cara Menjalankan Secara Lokal

### 1. Clone Repositori
```bash
git clone https://github.com/KhoirulFazri/my-ps.git
cd my-ps
```

### 2. Jalankan PostgreSQL dengan Docker Compose
```bash
docker compose up -d
```
*(Jika sudah memiliki PostgreSQL lokal, sesuaikan `DATABASE_URL` pada file `.env`.)*

### 3. Install Dependensi & Konfigurasi Environment
```bash
cd source-code
cp .env.example .env
npm install
```

Edit `.env` bila perlu (default `DATABASE_URL` sudah cocok dengan `docker-compose.yml`).

### 4. Sinkronisasi Schema & Seed Data Demo
```bash
npm run db:setup
```
Perintah di atas menjalankan `prisma db push` dan `tsx prisma/seed.ts`.

### 5. Jalankan Aplikasi
```bash
npm run dev
```
Buka [http://localhost:3000](http://localhost:3000).

---

## Akun Demo (Hasil Seed)

| Role | Email | Password |
| --- | --- | --- |
| **Admin** | `admin@myps.id` | `admin123` |
| **User** | `gamer@myps.id` | `user1234` |

Kode promo demo yang langsung bisa dicoba saat checkout: `MYPS10`, `WEEKEND25K`, `NEWGAMER`.

---

## Pengujian & Quality Checks

Jalankan dari direktori `source-code/`:

```bash
npm run test       # Jalankan unit & API route tests (Vitest)
npm run typecheck  # Pemeriksaan tipe TypeScript
npm run lint       # Pemeriksaan ESLint
npm run build      # Build produksi Next.js
```

---

## Ringkasan REST API

| Method | Endpoint | Akses | Deskripsi |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Publik | Registrasi akun baru (bcrypt) |
| `GET/POST` | `/api/auth/[...nextauth]` | Publik | NextAuth v5 session & login |
| `GET/PATCH` | `/api/profile` | Auth | Profil pengguna, ringkasan pesanan & ubah password |
| `GET/POST` | `/api/consoles` | Publik / Admin | Daftar katalog konsol & tambah unit baru |
| `GET/PATCH/DELETE` | `/api/consoles/[id]` | Publik / Admin | Detail, edit, ubah stok, atau hapus/arsip konsol |
| `GET/POST` | `/api/transactions` | Auth / Publik | Riwayat pesanan & buat pesanan (atomic stock decrement) |
| `GET/PATCH/DELETE` | `/api/transactions/[code]` | Publik / Owner / Admin | Lacak kode booking, batalkan, atau update workflow admin |
| `GET/POST` | `/api/promos` | Publik / Admin | Daftar promo aktif & tambah promo |
| `POST` | `/api/promos/validate` | Publik | Validasi & hitung diskon promo |
| `GET/POST` | `/api/reviews` | Publik | Daftar ulasan & kirim ulasan baru |
| `GET` | `/api/users` | Admin | Daftar pengguna & statistik pesanan |
| `PATCH/DELETE` | `/api/users/[id]` | Admin | Ubah role atau hapus pengguna |
| `GET` | `/api/admin/stats` | Admin | Statistik KPI & analitik dashboard |
| `GET` | `/api/health` | Publik | Cek status kesehatan aplikasi & PostgreSQL |
