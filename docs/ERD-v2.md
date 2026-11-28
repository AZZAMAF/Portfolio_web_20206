# ERD v2 — Portfolio Fullstack + Admin CMS

Nov 28, 2026 · @azzam

**Dasar:** PostgreSQL (Neon), project ↔ kategori N:M, FR-28 (audit log) versi minimal disetujui. Diagram Mermaid di bawah sudah lolos parser Mermaid resmi.

**Perubahan dari v1:** `media.url` dihapus (URL dibentuk dari env); semua referensi file lewat FK dengan RESTRICT, JSONB hanya teks; trigger `updated_at`; batas ukuran per tipe file di DB; nomor telepon punya satu sumber; regex slug dan enum social link dirapikan; FR-28 ditulis lengkap dengan effort.

## 1. Diagram (Mermaid)

```mermaid
erDiagram
    admin_users ||--o{ content_audit_log : "melakukan perubahan"
    site_settings }o--o| media : "hero_portrait"
    site_settings }o--o| media : "og_image"
    site_settings }o--o| media : "cv_file"
    certificates }o--|| media : "image"
    experiences }o--o| media : "photo"
    projects }o--o| media : "mockup"
    services }o--o| experiences : "see more"
    projects ||--o{ project_categories : "punya"
    categories ||--o{ project_categories : "mengelompokkan"

    admin_users {
        bigint id PK
        varchar email UK
        varchar password_hash
        int token_version "naik saat logout"
        timestamptz last_login_at
        timestamptz created_at
        timestamptz updated_at
    }
    site_settings {
        smallint id PK "selalu 1"
        varchar site_title
        varchar meta_description
        bigint hero_portrait_id FK
        bigint og_image_id FK
        bigint cv_media_id FK
        varchar logo_text
        varchar contact_email
        varchar contact_phone "sumber tunggal, link WA diturunkan"
        varchar copyright_text
        timestamptz created_at
        timestamptz updated_at
    }
    sections {
        bigint id PK
        varchar key UK
        jsonb content "teks saja, divalidasi zod"
        boolean is_published
        timestamptz created_at
        timestamptz updated_at
    }
    media {
        bigint id PK
        varchar storage_key UK "URL dibentuk dari env"
        varchar mime_type
        int size_bytes
        int width
        int height
        varchar alt_text
        timestamptz created_at
    }
    services {
        bigint id PK
        varchar number_label
        varchar title
        text body
        bigint experience_id FK
        boolean is_published
        int sort_order
        timestamptz created_at
        timestamptz updated_at
    }
    certificates {
        bigint id PK
        varchar title
        varchar issuer
        smallint year
        bigint image_id FK
        text credential_url
        boolean is_published
        int sort_order
        timestamptz created_at
        timestamptz updated_at
    }
    experiences {
        bigint id PK
        varchar role
        varchar organization
        date start_date
        date end_date "null berarti sekarang"
        text description
        bigint photo_id FK
        boolean is_published
        int sort_order
        timestamptz created_at
        timestamptz updated_at
    }
    projects {
        bigint id PK
        varchar title
        varchar slug UK
        text summary
        bigint mockup_id FK
        text live_url
        text repo_url
        text figma_url
        boolean is_published
        int sort_order
        timestamptz created_at
        timestamptz updated_at
    }
    categories {
        bigint id PK
        varchar name UK
        varchar slug UK
        int sort_order
        timestamptz created_at
        timestamptz updated_at
    }
    project_categories {
        bigint project_id PK, FK
        bigint category_id PK, FK
    }
    marquee_items {
        bigint id PK
        varchar label
        boolean is_published
        int sort_order
        timestamptz created_at
        timestamptz updated_at
    }
    social_links {
        bigint id PK
        varchar platform
        text url
        varchar label
        boolean is_published
        int sort_order
        timestamptz created_at
        timestamptz updated_at
    }
    content_audit_log {
        bigint id PK
        bigint admin_id FK
        varchar entity
        bigint entity_id
        varchar action
        timestamptz changed_at
    }
```

## 2. Tabel per entitas

**Konvensi untuk semua tabel konten:**

- `id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY` (kecuali `site_settings`).
- `created_at` / `updated_at timestamptz NOT NULL DEFAULT now()`, dan **trigger `set_updated_at()` BEFORE UPDATE** di setiap tabel yang punya `updated_at`. Tanpa trigger ini, `updated_at` tidak pernah berubah.
- Tabel list punya `is_published boolean NOT NULL DEFAULT false` dan `sort_order int NOT NULL DEFAULT 0`. Semua query list memakai `ORDER BY sort_order, id` supaya urutan deterministik.
- **Aturan file:** teks boleh di JSONB, file selalu lewat FK ke `media` dengan `ON DELETE RESTRICT`. Mengganti gambar = upload baru, arahkan FK ke media baru, baru hapus yang lama.

### admin\_users — FR-05, FR-06, FR-08

| Kolom | Tipe | Key | Constraint | Catatan |
| --- | --- | --- | --- | --- |
| email | varchar(254) | UK | NOT NULL, disimpan lowercase |  |
| password\_hash | varchar(255) |  | NOT NULL | bcrypt, cost ≥ 10 |
| token\_version | int |  | NOT NULL DEFAULT 0 | Disimpan di JWT; logout menaikkan nilainya sehingga token lama invalid. Konsekuensi: setiap request admin butuh 1 query untuk mencocokkan versi |
| last\_login\_at | timestamptz |  | NULL |  |

### site\_settings — FR-03, FR-04, FR-21, FR-25

| Kolom | Tipe | Key | Constraint | Catatan |
| --- | --- | --- | --- | --- |
| id | smallint | PK | `CHECK (id = 1)` | Singleton |
| site\_title | varchar(70) |  | NOT NULL |  |
| meta\_description | varchar(160) |  | NOT NULL |  |
| hero\_portrait\_id | bigint | FK → media | NULL, ON DELETE RESTRICT | **Baru.** Dipindah dari JSONB supaya gambar LCP terlindungi |
| og\_image\_id | bigint | FK → media | NULL, ON DELETE RESTRICT |  |
| cv\_media\_id | bigint | FK → media | NULL, ON DELETE RESTRICT | NULL berarti tombol CV disembunyikan |
| logo\_text | varchar(60) |  | NOT NULL |  |
| contact\_email | varchar(254) |  | NOT NULL | Sumber tunggal untuk email; link `mailto:` dibentuk dari sini |
| contact\_phone | varchar(16) |  | NULL, `CHECK (contact_phone ~ '^\+[1-9][0-9]{7,14}$')` | Format E.164. **Sumber tunggal** untuk nomor; link WhatsApp `https://wa.me/<digit>` diturunkan dari sini |
| copyright\_text | varchar(120) |  | NOT NULL |  |

### sections — FR-01, FR-09, FR-12, FR-21

| Kolom | Tipe | Key | Constraint | Catatan |
| --- | --- | --- | --- | --- |
| key | varchar(40) | UK | `CHECK (key IN ('navbar','hero','about','services_intro','certificates_intro','experience_intro','portfolio_intro','contact_cta','footer'))` | Menambah **field** cukup ubah schema zod; menambah **section** butuh migration (CHECK ini) |
| content | jsonb |  | NOT NULL, `CHECK (jsonb_typeof(content) = 'object')` | **Teks saja.** Contoh hero: `{heading, badge, tagline, cta_label}` |
| is\_published | boolean |  | NOT NULL DEFAULT true | Section default tampil, beda dengan item list |

### media — FR-04, FR-08, FR-10

| Kolom | Tipe | Key | Constraint | Catatan |
| --- | --- | --- | --- | --- |
| storage\_key | varchar(255) | UK | NOT NULL | Path di bucket. URL publik = `STORAGE_PUBLIC_BASE_URL` (env) + `storage_key`. **Kolom `url` dihapus**, jadi pindah S3 → R2 = copy file + ganti 1 env, tanpa update data |
| mime\_type | varchar(40) |  | `CHECK (mime_type IN ('image/jpeg','image/png','image/webp','application/pdf'))` |  |
| size\_bytes | int |  | `CHECK ((mime_type = 'application/pdf' AND size_bytes BETWEEN 1 AND 5242880) OR (mime_type <> 'application/pdf' AND size_bytes BETWEEN 1 AND 2097152))` | Batas per tipe ditegakkan di DB, bukan cuma di app |
| width / height | int |  | NULL, `CHECK (width > 0 AND height > 0)` | Untuk atribut `<img>` (mencegah CLS) |
| alt\_text | varchar(200) |  | `CHECK (mime_type = 'application/pdf' OR length(trim(alt_text)) > 0)` | Gambar wajib punya alt |

### services — FR-11, FR-12

| Kolom | Tipe | Key | Constraint | Catatan |
| --- | --- | --- | --- | --- |
| number\_label | varchar(4) |  | NOT NULL | "01" |
| title | varchar(60) |  | NOT NULL |  |
| body | text |  | NOT NULL, `CHECK (length(body) <= 400)` |  |
| experience\_id | bigint | FK → experiences | NULL, ON DELETE SET NULL | Tujuan link "See more" |

### certificates — FR-11, FR-12, FR-23

| Kolom | Tipe | Key | Constraint | Catatan |
| --- | --- | --- | --- | --- |
| title | varchar(120) |  | NOT NULL |  |
| issuer | varchar(120) |  | NOT NULL |  |
| year | smallint |  | `CHECK (year BETWEEN 2000 AND 2100)` |  |
| image\_id | bigint | FK → media | NOT NULL, ON DELETE RESTRICT |  |
| credential\_url | text |  | NULL, `CHECK (credential_url ~ '^https://')` |  |

### experiences — FR-11, FR-12

| Kolom | Tipe | Key | Constraint | Catatan |
| --- | --- | --- | --- | --- |
| role | varchar(120) |  | NOT NULL |  |
| organization | varchar(120) |  | NOT NULL |  |
| start\_date | date |  | NULL, `CHECK (is_published = false OR start_date IS NOT NULL)` | Boleh kosong selama draft |
| end\_date | date |  | NULL, `CHECK (end_date IS NULL OR end_date >= start_date)` | NULL berarti masih berlangsung |
| description | text |  | NOT NULL |  |
| photo\_id | bigint | FK → media | NULL, ON DELETE RESTRICT |  |

### projects — FR-11, FR-12, FR-22

| Kolom | Tipe | Key | Constraint | Catatan |
| --- | --- | --- | --- | --- |
| title | varchar(120) |  | NOT NULL |  |
| slug | varchar(140) | UK | NOT NULL, `CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')` | Regex diperbaiki: `---` dan `-abc-` ditolak |
| summary | text |  | NULL |  |
| mockup\_id | bigint | FK → media | NULL, ON DELETE RESTRICT |  |
| live\_url / repo\_url / figma\_url | text |  | NULL, masing-masing `~ '^https://'`; `CHECK (is_published = false OR COALESCE(live_url, repo_url, figma_url) IS NOT NULL)` | Minimal satu link saat publish, sekarang ditegakkan di DB |

### categories — FR-22, FR-25

| Kolom | Tipe | Key | Constraint | Catatan |
| --- | --- | --- | --- | --- |
| name | varchar(40) | UK | NOT NULL | Chip "All" tidak disimpan, itu logika UI |
| slug | varchar(40) | UK | NOT NULL, regex sama dengan `projects.slug` |  |

### project\_categories (tabel penghubung) — FR-22

| Kolom | Tipe | Key | Constraint | Catatan |
| --- | --- | --- | --- | --- |
| project\_id | bigint | PK, FK → projects | ON DELETE CASCADE |  |
| category\_id | bigint | PK, FK → categories | ON DELETE RESTRICT | Menegakkan US-19 AC2 di DB. **Index wajib** di kolom ini |

### marquee\_items — FR-25

| Kolom | Tipe | Key | Constraint | Catatan |
| --- | --- | --- | --- | --- |
| label | varchar(40) |  | NOT NULL | "WEB DEV" |

### social\_links — FR-25

| Kolom | Tipe | Key | Constraint | Catatan |
| --- | --- | --- | --- | --- |
| platform | varchar(20) |  | `CHECK (platform IN ('linkedin','github','instagram','behance','dribbble','other'))` | **WhatsApp dan email dihapus** dari enum karena diturunkan dari `site_settings` |
| url | text |  | NOT NULL, `CHECK (url ~ '^https://')` | `mailto:` tidak lagi diizinkan di sini |
| label | varchar(40) |  | NOT NULL | Untuk `aria-label` ikon |

### content\_audit\_log — FR-28

| Kolom | Tipe | Key | Constraint | Catatan |
| --- | --- | --- | --- | --- |
| admin\_id | bigint | FK → admin\_users | NOT NULL, ON DELETE RESTRICT |  |
| entity | varchar(40) |  | `CHECK (entity IN ('site_settings','sections','media','services','certificates','experiences','projects','categories','marquee_items','social_links'))` |  |
| entity\_id | bigint |  | NOT NULL | Tanpa FK (polymorphic) supaya log tetap ada setelah item dihapus |
| action | varchar(10) |  | `CHECK (action IN ('create','update','delete','reorder'))` |  |
| changed\_at | timestamptz |  | NOT NULL DEFAULT now() | Append-only, tanpa `updated_at` dan tanpa trigger |

## 3. Penjelasan relasi

| Relasi | Kardinalitas | Alasan |
| --- | --- | --- |
| admin\_users → content\_audit\_log | 1:N | Satu admin melakukan banyak perubahan |
| site\_settings → media (hero, og, cv) | N:1, opsional | Settings menunjuk file; media bisa dipakai ulang. RESTRICT mencegah file yang sedang dipakai terhapus |
| certificates → media | N:1, wajib | Sertifikat tanpa gambar tidak berguna di lightbox |
| experiences / projects → media | N:1, opsional | Foto dan mockup belum ada untuk sebagian besar item |
| services → experiences | N:1, opsional | Kartu "Coaching" menunjuk ke entri Teaching; FK lebih aman daripada anchor string |
| projects ↔ categories | **N:M** lewat `project_categories` | Satu project bisa masuk beberapa kategori; PK komposit mencegah pasangan duplikat |
| sections, marquee\_items, social\_links | Berdiri sendiri | Tidak punya relasi ke entitas lain. `sections` sekarang benar-benar tanpa referensi file |

## 4. Normalisasi, index, dan keputusan trade-off

**Normalisasi:** tabel relasional sampai 3NF. Redundansi yang ada di v1 sudah dihapus: `media.url` (bisa diturunkan dari `storage_key`) dan nomor telepon ganda (WhatsApp sekarang diturunkan dari `contact_phone`). Satu pengecualian yang disengaja tetap `sections.content` (JSONB), dan sekarang isinya hanya teks.

**Index:** PK dan UK otomatis ter-index. Tambahkan index di `project_categories(category_id)` untuk pengecekan RESTRICT. Di luar itu tidak perlu index tambahan: tiap tabel kemungkinan berisi kurang dari 100 baris, jadi sequential scan lebih cepat.

**Keputusan yang punya trade-off:**

1. **`sections` memakai JSONB berisi teks saja.** Untung: field baru tanpa migration, tidak ada 9 tabel satu-baris. Rugi: menambah section baru tetap butuh migration (CHECK `key`), dan validasi bentuk JSON ada di app (zod), bukan di DB. Risiko integritas file sudah hilang karena semua file lewat FK.
2. **Semua FK ke `media` memakai RESTRICT.** Untung: file yang sedang dipakai tidak bisa terhapus, termasuk portrait Hero. Rugi: alur ganti gambar jadi dua langkah (arahkan ke media baru, baru hapus yang lama). Ini ditangani UI admin, bukan oleh admin secara manual.
3. **URL media dibentuk saat runtime.** Untung: migrasi storage tanpa migrasi data, sesuai target portabilitas PRD. Rugi: setiap response publik perlu menggabungkan base URL + key (biaya diabaikan).
4. **Logout memakai `token_version`.** Untung: tidak ada tabel session. Rugi: logout mematikan semua session di semua device, dan setiap request admin butuh 1 query DB. Untuk admin tunggal, keduanya bisa diterima.
5. **Rate limit login in-memory.** Untung: nol tabel. Rugi: kalau di-scale ke N instance, limit efektif jadi 5 × N, dan restart mereset hitungan. Aman untuk MVP; pindah ke store Postgres kalau scaling benar-benar dipakai.
6. **`site_settings` singleton dengan kolom bertipe.** Constraint per kolom tetap bisa dipakai; settings baru butuh migration, dan itu jarang terjadi.
7. **ID `bigint identity`, bukan UUID.** Lebih sederhana. Risiko ID bisa ditebak tidak relevan karena semua write butuh auth.
8. **`content_audit_log` versi minimal (FR-28).** Hanya siapa, apa, kapan; tanpa diff, tanpa UI. Data tetap utuh saat migrasi hosting karena Postgres di Neon tidak ikut pindah. Metrik dihitung manual:

```sql
SELECT date_trunc('month', changed_at) AS bulan, count(*)
FROM content_audit_log
GROUP BY 1
ORDER BY 1;
```

9. **Hard delete + `is_published`, tanpa soft delete.** `is_published` sudah menutup kebutuhan menyembunyikan tanpa menghapus.
10. **`sort_order` integer + `ORDER BY sort_order, id`.** Reorder menulis ulang urutan dalam satu transaksi; tie-breaker `id` membuat urutan selalu deterministik.

## 5. Traceability: entitas → FR

| Entitas | FR |
| --- | --- |
| admin\_users | FR-05, FR-06, FR-08 |
| site\_settings | FR-03, FR-04, FR-21, FR-25 |
| sections | FR-01, FR-09, FR-12, FR-21 |
| media | FR-04, FR-08, FR-10 |
| services | FR-11, FR-12 |
| certificates | FR-11, FR-12, FR-23 |
| experiences | FR-11, FR-12 |
| projects | FR-11, FR-12, FR-22 |
| categories | FR-22, FR-25 |
| project\_categories | FR-22 |
| marquee\_items | FR-25 |
| social\_links | FR-25 |
| content\_audit\_log | FR-28 |

FR-26 (seed dari `content.js`) mengisi semua tabel konten tanpa butuh entitas sendiri.

## 6. Tambahan untuk PRD: FR-28

| ID | Requirement | US | Effort |
| --- | --- | --- | --- |
| FR-28 | Setiap write admin yang berhasil (create, update, delete, reorder) menulis satu baris ke `content_audit_log` lewat satu middleware. Tanpa diff, tanpa UI di MVP | Metrik "frekuensi update konten" (PRD section 5) | S, sekitar 1–2 jam \[estimasi\] |

**Catatan implementasi:** schema ditulis sebagai migration di repo (Prisma atau Drizzle) dan dijalankan di pipeline sebelum deploy. Kalau pakai Prisma, `@updatedAt` bisa menggantikan trigger, tapi trigger lebih aman karena juga berlaku untuk perubahan lewat SQL langsung. Pemilihan tool diputuskan di Fase 3.
