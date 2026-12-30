# MyPS Console Rental (`source-code`)

Folder aplikasi Next.js 15, TypeScript, dan Prisma untuk MyPS Console Rental.

## Cara Jalankan

```bash
# 1. Jalankan PostgreSQL dari docker-compose.yml di folder root (port 5433)
npm run db:up

# 2. Push schema dan masukkan data demo
npm run db:setup

# 3. Jalankan server lokal di http://localhost:3000
npm run dev
```

## Cek Kode & Test

```bash
npm run test       # Vitest unit & API tests
npm run typecheck  # TypeScript check
npm run lint       # ESLint check
npm run build      # Production build
```

Penjelasan struktur repo dan endpoint API ada di [README.md](../README.md).
