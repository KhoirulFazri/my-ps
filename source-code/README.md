# MyPS Console Rental — `source-code`

Aplikasi Next.js 15 + TypeScript + Prisma (PostgreSQL) untuk **MyPS Console Rental**.

## Quick Commands

```bash
# 1. Start PostgreSQL container (dari docker-compose.yml di root)
npm run db:up

# 2. Push schema & isi data demo (admin, user, konsol, promo, transaksi, ulasan)
npm run db:setup

# 3. Jalankan dev server di http://localhost:3000
npm run dev
```

## Verifikasi & Testing

```bash
npm run test       # Vitest unit & API tests
npm run typecheck  # TypeScript strict check
npm run lint       # ESLint check
npm run build      # Production build
```

Lihat dokumentasi lengkap di [README.md](../README.md).
