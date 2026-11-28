# PRD v2.1 — Portfolio Fullstack + Admin CMS (Delta dari PRD v0.1)

Nov 28, 2026 · @azzam

Dokumen ini menggabungkan PRD lama (v0.1, portfolio statis React) ke PRD v2. Yang ditulis di sini hanya bagian yang berubah; sisanya PRD v2 tetap berlaku.

## A. Yang dipertahankan dari PRD lama

- **Information architecture 10 section** (Navbar, Hero, Marquee, About, Services, Certificates, Experience, Portfolio, Contact CTA, Footer), **design tokens**, daftar komponen, dan interaksi (lightbox, slider, filter chip, reduced-motion). Semua tetap menjadi spesifikasi frontend.
- **Stack frontend:** React 18 + Vite, Tailwind v4, JavaScript.
- **NFR lama:** breakpoint, WCAG 2.1 AA, satu H1, `sitemap.xml`/`robots.txt`, target browser. Semuanya diadopsi apa adanya.
- **Prinsip "teks tidak boleh tinggal di komponen"** tetap berlaku. Bedanya, sumbernya sekarang DB, bukan `content.js`.

## B. Konflik dengan v2 & keputusannya

| # | PRD lama | PRD v2 | Keputusan |
| --- | --- | --- | --- |
| 1 | Non-goal: tidak ada CMS, tidak ada admin | Admin CMS adalah fitur inti | **Ikut v2.** Non-goal lama dicabut |
| 2 | Konten di `src/data/content.js` | Konten di Postgres | **`content.js` dijadikan seed data.** Isinya otomatis masuk DB lewat seed script, jadi kerja yang sudah ada tidak terbuang |
| 3 | Hosting Vercel/Netlify | EC2 sekarang, hosting gratis nanti | **Ikut v2.** Vercel/Netlify dicatat sebagai kandidat hosting frontend saat migrasi |
| 4 | Contact form lewat Formspree/EmailJS | Contact form non-goal | **Formspree masuk MVP sebagai Should.** Layanan pihak ketiga tanpa backend, effort S, langsung menyelesaikan goal "jalur kontak cepat" |
| 5 | Lighthouse Performance 90+ | 85 | **Pilih 90, dengan syarat FR-21.** Konten dari API bikin waterfall (HTML → JS → fetch → render) sehingga LCP turun. Solusinya, server menyisipkan data konten ke HTML awal |
| 6 | Newsletter "kalau ada" | Tidak dibahas | **Dihapus.** Tidak ada mailing list, jadi tidak ada masalah yang diselesaikan |
| 7 | Klaim yang tidak bisa dibuktikan (badge "3 Years", testimonial, stats) dan banyak konten yang masih kosong | — | **CMS menyelesaikan ini.** Semua jadi field yang bisa diedit plus `is_published`. Launch tidak perlu menunggu konten lengkap; item kosong cukup disembunyikan |

## C. Perubahan ke PRD v2

### Section 3 — Persona

Tetap 3 persona. Freelance client dan pihak sekolah/akademi dari PRD lama digabung ke kebutuhan HR (bukti dan jalur kontak), karena kebutuhan intinya sama.

### Section 5 — Success metrics (revisi)

| Metrik | Target |
| --- | --- |
| Lighthouse Performance mobile | ≥ 90 \[asumsi\] |
| Lighthouse Accessibility / SEO | ≥ 95 / ≥ 95 \[asumsi\] |
| Klik ke kontak (email/WA/LinkedIn/form) | Dilacak sejak launch; target ditetapkan setelah 1 bulan ada data |
| Teks sisa template (Jayesh, +91, ineTrade, "Awsome") | 0, dicek dengan grep di seed dan DB |

### Section 6 — User stories (tambahan)

- **US-16** — Sebagai visitor, aku ingin memfilter portfolio per kategori.
  - AC1: Chip "All" menampilkan semua project yang published.
  - AC2: Chip kategori hanya menampilkan project dengan kategori itu.
  - AC3: Satu project bisa punya lebih dari satu kategori dan tampil di setiap chip yang relevan \[asumsi\].
- **US-17** — Sebagai visitor, aku ingin melihat sertifikat dalam ukuran penuh.
  - AC1: Klik kartu membuka lightbox.
  - AC2: Lightbox bisa ditutup dengan Esc, tombol close, atau klik di luar.
  - AC3: Focus terkunci di dalam lightbox selama terbuka.
- **US-18** — Sebagai visitor, aku ingin mengirim email lewat Contact CTA.
  - AC1: Email yang tidak valid ditolak di client.
  - AC2: Ada state loading, sukses, dan error.
  - AC3: Endpoint Formspree dibaca dari env, tidak di-hardcode.
- **US-19** — Sebagai admin, aku ingin mengelola kategori portfolio, item marquee, social links, dan info kontak.
  - AC1: Perubahan langsung tampil di Navbar, Marquee, dan Footer.
  - AC2: Kategori yang masih dipakai project tidak bisa dihapus sebelum project-nya dipindahkan dulu.

### Section 7 — Functional requirements (tambahan)

| ID | Requirement | US |
| --- | --- | --- |
| FR-21 | Express menyisipkan payload `GET /api/content` ke `index.html` (`window.__CONTENT__`) bersama meta tag, supaya render pertama tidak butuh fetch | US-01, US-04 |
| FR-22 | Relasi project ↔ kategori N:M + filter client-side | US-16 |
| FR-23 | Lightbox sertifikat yang aksesibel (focus trap, Esc) | US-17 |
| FR-24 | Integrasi Formspree untuk Contact CTA | US-18 |
| FR-25 | CRUD untuk kategori, marquee items, social links, contact info | US-19 |
| FR-26 | Seed script yang mengimpor `content.js` ke DB | US-01 |
| FR-27 | `sitemap.xml` dan `robots.txt` | US-04 |
| FR-28 | Setiap write admin yang berhasil (create/update/delete/reorder) menulis satu baris ke content\_audit\_log lewat satu middleware. Tanpa diff, tanpa UI di MVP. Effort S, sekitar 1–2 jam \[estimasi\] | Metrik frekuensi update konten |

### Konten yang bisa diedit di admin, per section (bahan ERD)

- **Site settings:** title, meta description, OG image, CV, logo text.
- **Navbar:** label menu.
- **Hero:** heading, badge, tagline, portrait, CTA label.
- **Marquee:** list item.
- **About:** paragraf.
- **Services:** 3 kartu (nomor, judul, copy, link ke entri experience).
- **Certificates:** gambar, judul, issuer, tahun, link credential.
- **Experience:** foto, role, organisasi, rentang tanggal, deskripsi.
- **Portfolio:** heading, kategori, project (mockup, judul, link, kategori).
- **Contact CTA:** heading dan subtext.
- **Footer:** bio, social links, email, telepon, copyright.

### Section 9 — Scope (tambahan "Nanti")

Halaman case study, toggle ID/EN, dark mode, blog, analytics (Plausible/GA), dan layout slider untuk sertifikat (MVP pakai grid dulu).

### Section 10 — Risiko (tambahan)

| Risiko | Mitigasi |
| --- | --- |
| Konten asli banyak yang belum ada (sertifikat, foto experience, project) | Launch dengan `is_published = false` untuk item yang belum lengkap, lalu isi bertahap dari admin tanpa redeploy |

## D. Open questions yang masih tersisa

1. **Tanggal pengumpulan final project kapan?**
2. **Domain:** sudah punya, mau beli, atau pakai subdomain gratis? Ini memblokir HTTPS dan cookie login.
3. **Akun AWS:** baru atau sudah pernah punya?
4. **Apakah satu project memang bisa masuk lebih dari satu kategori?** Kalau tidak, relasinya cukup 1:N dan ERD-nya lebih sederhana. Default: N:M.

Pertanyaan konten dari PRD lama (isi sertifikat, tanggal experience, daftar project) sekarang **tidak lagi memblokir development**, karena semuanya bisa diisi lewat admin setelah launch.
