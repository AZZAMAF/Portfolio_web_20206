# PRD v2.1 — Portfolio Fullstack + Admin CMS (Delta dari PRD v0.1)

Nov 28, 2026 · @azzam · Revisi 2 (hasil review)

Dokumen ini menggabungkan PRD lama (v0.1, portfolio statis React) ke PRD v2. Yang ditulis di sini hanya bagian yang berubah; sisanya PRD v2 tetap berlaku. Kalau ada yang bertentangan dengan PRD v2, dokumen ini yang menang.

**Perubahan di revisi 2:** prioritas MoSCoW per FR; migrasi CSS Modules → Tailwind v4 (FR-29); tracking klik kontak tanpa analytics pihak ketiga (FR-30); auth pakai session cookie, bukan JWT (FR-31); pipeline upload media (FR-32); deploy & CI (FR-33); FR-21 ditambah escaping dan cache; FR-28 memperjelas `reorder`; metrik frekuensi update konten ditambahkan; open question N:M ditutup; dua risiko baru.

## A. Yang dipertahankan dari PRD lama

- **Information architecture 10 section** (Navbar, Hero, Marquee, About, Services, Certificates, Experience, Portfolio, Contact CTA, Footer), **design tokens**, daftar komponen, dan interaksi (lightbox, slider, filter chip, reduced-motion). Semua tetap menjadi spesifikasi frontend.
- **Stack frontend:** React 18 + Vite, Tailwind v4, JavaScript. Kode saat ini (termasuk section yang sudah jadi) masih pakai CSS Modules; migrasinya jadi tugas tersendiri di FR-29 dan dikerjakan sebelum komponen baru ditambah, supaya tidak ada dua sistem styling sekaligus.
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
| Klik ke kontak (email/WA/LinkedIn/form) | Dilacak sejak launch lewat FR-30; target ditetapkan setelah 1 bulan ada data |
| Frekuensi update konten | Dihitung per bulan dari `content_audit_log` (FR-28); target ditetapkan setelah 1 bulan ada data |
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
  - AC4: Form punya field honeypot tersembunyi (`_gotcha`) untuk menahan spam. Kuota Formspree free 50 submit/bulan cukup untuk portfolio; kalau habis, form menampilkan error dan link email tetap jadi jalur cadangan.
- **US-19** — Sebagai admin, aku ingin mengelola kategori portfolio, item marquee, social links, dan info kontak.
  - AC1: Perubahan langsung tampil di Navbar, Marquee, dan Footer.
  - AC2: Kategori yang masih dipakai project tidak bisa dihapus sebelum project-nya dipindahkan dulu.

### Section 7 — Functional requirements (tambahan)

Prioritas memakai MoSCoW. **Must** = tanpa ini MVP tidak bisa dikumpulkan; **Should** = dikerjakan kalau Must sudah selesai; **Could** = dipotong pertama kalau waktu mepet. FR-01 s.d. FR-12 dari PRD v2 juga perlu diberi label yang sama.

| ID | Requirement | US | Prioritas | Effort \[estimasi\] |
| --- | --- | --- | --- | --- |
| FR-21 | Express menyisipkan payload `GET /api/content` ke `index.html` (`window.__CONTENT__`) bersama meta tag, supaya render pertama tidak butuh fetch. **Wajib:** JSON di-escape sebelum disisipkan (minimal `<` → `\u003c`, plus `\u2028`/`\u2029`), supaya teks CMS berisi `</script>` tidak merusak halaman atau jadi celah XSS. Payload di-cache di memori proses Express dan cache dikosongkan setiap kali ada write admin yang berhasil, supaya request publik tidak menunggu Neon bangun dari idle | US-01, US-04 | Must | M |
| FR-22 | Relasi project ↔ kategori N:M + filter client-side | US-16 | Should | S |
| FR-23 | Lightbox sertifikat yang aksesibel (focus trap, Esc) | US-17 | Should | S |
| FR-24 | Integrasi Formspree untuk Contact CTA, dengan honeypot | US-18 | Should | S |
| FR-25 | CRUD untuk kategori, marquee items, social links, contact info | US-19 | Must | M |
| FR-26 | Seed script yang mengimpor `content.js` ke DB, sekaligus membuat akun admin pertama dari env `ADMIN_EMAIL` dan `ADMIN_PASSWORD` | US-01 | Must | S |
| FR-27 | `sitemap.xml` dan `robots.txt` | US-04 | Must | S |
| FR-28 | Setiap write admin yang berhasil (create/update/delete/reorder) menulis satu baris ke `content_audit_log` lewat satu middleware. **Reorder** ditulis sebagai satu baris per aksi dengan `entity_id` NULL (bukan satu baris per item). Tanpa diff, tanpa UI di MVP | Metrik frekuensi update konten | Should | S, 1–2 jam |
| FR-29 | Migrasi styling dari CSS Modules ke Tailwind v4: token di `src/styles/tokens.css` dipindah ke blok `@theme`, lalu komponen dikonversi satu per satu dan file `*.module.css` dihapus. Selesai kalau tidak ada lagi `*.module.css` dan tampilan sama dengan desain Figma | — | Must | M |
| FR-30 | Tracking klik kontak tanpa analytics pihak ketiga: klik link email/WA/LinkedIn dan submit form mengirim `navigator.sendBeacon` ke `POST /api/track` (body: `channel`), yang menulis satu baris ke `contact_click_events`. Tanpa cookie, tanpa IP, tanpa data pribadi. Endpoint diberi rate limit | Metrik klik ke kontak | Should | S |
| FR-31 | Auth admin memakai session cookie, **menggantikan JWT di PRD v2**: `express-session` dengan store Postgres (`connect-pg-simple`); cookie `httpOnly`, `Secure`, `SameSite=Lax`, umur 7 hari; session ID diganti saat login; logout menghapus session; semua write admin dicek token CSRF. Reset password lewat script CLI di server (`npm run admin:reset-password`), tanpa alur email | FR-05, FR-06, FR-08 (PRD v2) | Must | M |
| FR-32 | Pipeline upload media: tipe dan ukuran divalidasi **sebelum** file diterima penuh (batas di `multer`, sama dengan CHECK di DB); gambar di-resize ke lebar maksimal 1600 px dan dikonversi ke WebP (`sharp`), lalu `width`/`height` dicatat; upload ke bucket dan insert row `media` dijalankan berpasangan, dan kalau insert gagal, object di bucket langsung dihapus; hapus media = hapus row dulu (kena RESTRICT kalau masih dipakai), baru hapus object | FR-04, FR-08, FR-10 (PRD v2) | Must | M |
| FR-33 | Deploy dan CI: GitHub Actions menjalankan lint + build di setiap PR; deploy ke EC2 menjalankan migration lalu restart proses. Di EC2: Nginx sebagai reverse proxy dengan HTTPS dari Let's Encrypt, Express dijalankan oleh `pm2` (atau `systemd`), dan Express di-set `trust proxy = 1` supaya rate limit login membaca IP asli. Region EC2 sama dengan region Neon | — | Must | M |

### Konten yang bisa diedit di admin, per section (bahan ERD)

- **Site settings:** title, meta description, OG image, CV, logo text.
- **Navbar:** label menu.
- **Hero:** heading, badge, tagline, portrait, CTA label.
- **Marquee:** list item.
- **About:** paragraf.
- **Services:** 3 kartu (nomor, judul, copy, link ke entri experience). Admin dibatasi maksimal 3 kartu published (dicek di app), supaya layout tidak rusak.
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
| Konten asli banyak yang belum ada (sertifikat, foto experience, project) | Launch dengan `is_published = false` untuk item yang belum lengkap, lalu isi bertahap dari admin tanpa redeploy. Draft boleh disimpan tanpa gambar; aturan wajib-gambar baru berlaku saat publish |
| Scope terlalu besar untuk deadline final project (13+ tabel, auth, upload, SSR injection, migrasi Tailwind) | Kerjakan semua **Must** dulu sampai bisa di-deploy, baru **Should**. Kalau deadline mepet, FR-28, FR-30, FR-22 (cukup 1:N), dan FR-23 dipotong duluan |
| Neon free tier tidur saat idle; query pertama butuh beberapa ratus ms dan menurunkan LCP | Cache konten di memori (FR-21) dan region EC2 = region Neon (FR-33). Cek lagi dengan Lighthouse setelah deploy pertama |

## D. Open questions yang masih tersisa

1. **Tanggal pengumpulan final project kapan?**
2. **Domain:** sudah punya, mau beli, atau pakai subdomain gratis? Ini memblokir HTTPS dan cookie login.
3. **Akun AWS:** baru atau sudah pernah punya?
4. ~~Apakah satu project bisa masuk lebih dari satu kategori?~~ **Terjawab:** N:M, sudah jadi dasar ERD v2.

Pertanyaan konten dari PRD lama (isi sertifikat, tanggal experience, daftar project) sekarang **tidak lagi memblokir development**, karena semuanya bisa diisi lewat admin setelah launch.
