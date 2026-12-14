# Portfolio Abdullah Azzam Firdaus — fullstack + admin CMS

Portfolio React yang kontennya diambil dari Postgres dan diedit lewat halaman admin. Spesifikasi: [PRD v2.1](docs/PRD-v2.1.md) dan [ERD v2](docs/ERD-v2.md).

| Bagian | Stack |
| --- | --- |
| Frontend publik | React 18 + Vite, Tailwind v4 (`src/`) |
| Admin CMS | React, bundle terpisah di `/admin` (`src/admin/`) |
| API | Express 4, `pg`, zod (`server/`) |
| Database | PostgreSQL (Neon di produksi), migration SQL di `server/db/migrations/` |
| Auth | Session cookie di Postgres (`express-session` + `connect-pg-simple`) + token CSRF |
| Media | `multer` + `sharp` (WebP ≤ 1600 px), disimpan di S3 atau folder lokal |

## Menjalankan di lokal

Butuh Node 20+ dan Postgres.

```bash
cp .env.example .env          # isi DATABASE_URL, ADMIN_EMAIL, ADMIN_PASSWORD (min. 12 karakter)
npm install
npm run db:migrate            # buat tabel sesuai ERD v2
npm run db:seed               # impor konten lama + buat akun admin pertama
npm run dev                   # API di :3000, Vite di :5173 (proxy /api ke :3000)
```

Buka http://localhost:5173 untuk situs dan http://localhost:5173/admin.html untuk admin. Di produksi admin ada di `/admin`.

Mode produksi di lokal (untuk cek injeksi konten FR-21):

```bash
npm run build
NODE_ENV=production SESSION_SECRET=dev DATABASE_SSL=false COOKIE_SECURE=false node server/index.js
```

## Script

| Script | Fungsi |
| --- | --- |
| `npm run dev` | API + Vite bersamaan |
| `npm run build` | Build situs dan admin ke `dist/` |
| `npm start` | Jalankan Express produksi (melayani `dist/`) |
| `npm run lint` | ESLint |
| `npm test` | Tes integrasi API (butuh DB yang sudah di-migrate dan di-seed) |
| `npm run db:migrate` | Jalankan migration yang belum jalan |
| `npm run db:seed` | Isi DB dari `server/db/seed/content.js`; aman dijalankan ulang. `npm run dev` otomatis menjalankan migrate + seed dulu |
| `npm run admin:reset-password -- <email>` | Ganti password admin dari terminal server (FR-31) |

## Cara kerja konten

- Semua teks dan gambar ada di DB. Komponen membaca lewat `useContent()` (`src/lib/content.jsx`).
- Di produksi Express menyisipkan `window.__CONTENT__`, title, meta description, Open Graph, dan preload foto hero ke `index.html`, jadi render pertama tidak menunggu fetch. JSON di-escape (`<`, `>`, `&`, U+2028/2029) supaya teks CMS tidak bisa menutup tag `<script>`.
- Payload di-cache di memori proses dan dikosongkan setiap ada write admin yang sukses. Karena itu Express harus jalan **satu instance** saja.
- Setiap write admin menulis satu baris ke `content_audit_log` (FR-28). Klik email, WhatsApp, social link, dan submit form tercatat di `contact_click_events` tanpa cookie atau IP (FR-30). Rekap bulanannya ada di Dashboard admin.
- Item yang belum lengkap disimpan sebagai draft. Database menolak publish experience tanpa tanggal mulai, project tanpa link, dan sertifikat tanpa gambar.

## Deploy (FR-33)

- **CI** (`.github/workflows/ci.yml`): lint, build, migrate, seed, dan tes API di Postgres sementara pada setiap PR.
- **Deploy** (`.github/workflows/deploy.yml`): setelah CI hijau di `main`, SSH ke EC2 lalu menjalankan `deploy/deploy.sh` (pull → `npm ci` → build → migrate → `pm2 reload`). Nonaktif sampai variable repo `DEPLOY_ENABLED=true` dan secret `EC2_HOST`, `EC2_USER`, `EC2_SSH_KEY`, `EC2_APP_DIR` diisi.
- **EC2**: Nginx sebagai reverse proxy (`deploy/nginx.conf`) dengan HTTPS dari Let's Encrypt (`certbot --nginx`), Express dijalankan `pm2` (`deploy/ecosystem.config.cjs`), `trust proxy = 1` sudah di-set di Express. Pilih region EC2 yang sama dengan region Neon.
- **Env produksi**: `NODE_ENV=production`, `DATABASE_URL` (Neon, SSL otomatis), `SESSION_SECRET`, `SITE_URL`, `STORAGE_DRIVER=s3`, `S3_BUCKET`, `S3_REGION`, `STORAGE_PUBLIC_BASE_URL`, `FORMSPREE_ENDPOINT`. Lihat `.env.example`.

## Struktur

```
server/
  db/migrations/   SQL migration (ERD v2)
  db/seed/         content.js lama + aset, sumber seed (FR-26)
  lib/             konten publik + cache, injeksi HTML, media, storage, zod schema
  middleware/      auth + CSRF, audit log
  routes/          public, auth, admin
  test/            tes integrasi
src/
  components/      section situs publik (Tailwind)
  admin/           admin CMS
  lib/             loader konten, tracking klik
  styles/index.css token desain di @theme Tailwind v4
deploy/            Nginx, pm2, script deploy
```
