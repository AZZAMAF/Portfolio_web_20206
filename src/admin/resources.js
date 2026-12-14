// Field definitions for the generic list pages. Names match the API and the
// server-side zod schemas (server/lib/schemas.js), which have the final say.

const published = { name: 'is_published', label: 'Tampil di website', type: 'checkbox', checkboxLabel: 'Published' }

export const RESOURCES = [
  {
    key: 'services',
    title: 'Services',
    hint: 'Maksimal 3 kartu yang tampil; kartu kedua tampil maroon.',
    summary: (r) => `${r.number_label} · ${r.title}`,
    fields: [
      { name: 'number_label', label: 'Nomor', max: 4 },
      { name: 'title', label: 'Judul', max: 60 },
      { name: 'body', label: 'Isi', type: 'textarea', max: 400 },
      { name: 'experience_id', label: 'Link "See more" ke experience', type: 'experience' },
      published,
    ],
  },
  {
    key: 'certificates',
    title: 'Certificates',
    hint: 'Gambar opsional: kalau diisi, kartu bisa diklik untuk melihat sertifikatnya. Section Certificates juga harus di-publish di menu Teks section.',
    summary: (r) => `${r.title} · ${r.issuer}${r.year ? ` · ${r.year}` : ''}`,
    fields: [
      { name: 'title', label: 'Judul', max: 120 },
      { name: 'issuer', label: 'Penerbit', max: 120 },
      { name: 'year', label: 'Tahun', type: 'number' },
      { name: 'image_id', label: 'Gambar', type: 'media' },
      { name: 'credential_url', label: 'Link credential (https://)', type: 'url' },
      published,
    ],
  },
  {
    key: 'experiences',
    title: 'Experience',
    hint: 'Tanggal opsional. Situs hanya menampilkan tahunnya, dan kalau kosong tahunnya tidak ditampilkan. Highlight tampil sebagai kotak kecil di kartu, hanya kalau label dan isinya diisi.',
    summary: (r) => `${r.role} · ${r.organization || '—'}`,
    fields: [
      { name: 'role', label: 'Peran / judul', max: 120 },
      { name: 'organization', label: 'Organisasi', max: 120 },
      { name: 'start_date', label: 'Mulai', type: 'date' },
      { name: 'end_date', label: 'Selesai (kosong = sekarang)', type: 'date' },
      { name: 'description', label: 'Deskripsi', type: 'textarea', max: 2000 },
      { name: 'photo_id', label: 'Foto', type: 'media' },
      { name: 'photo_focus', label: 'Crop foto di card (geser fotonya, atur zoom)', type: 'crop', imageField: 'photo_id', zoomField: 'photo_zoom' },
      { name: 'photo_zoom', type: 'hidden' },
      { name: 'highlight_1_label', label: 'Highlight 1: label (mis. "Taught")', max: 40 },
      { name: 'highlight_1_value', label: 'Highlight 1: isi (mis. "UI/UX design")', max: 80 },
      { name: 'highlight_2_label', label: 'Highlight 2: label', max: 40 },
      { name: 'highlight_2_value', label: 'Highlight 2: isi', max: 80 },
      published,
    ],
  },
  {
    key: 'projects',
    title: 'Projects',
    hint: 'Link opsional. Tanpa link, kartu tetap tampil tapi tanpa tombol See more.',
    summary: (r) => r.title,
    fields: [
      { name: 'title', label: 'Judul', max: 120 },
      { name: 'slug', label: 'Slug (huruf kecil-dan-tanda-hubung)', max: 140 },
      { name: 'summary', label: 'Ringkasan', type: 'textarea', max: 1000 },
      { name: 'mockup_id', label: 'Mockup', type: 'media' },
      { name: 'category_ids', label: 'Kategori', type: 'categories' },
      { name: 'live_url', label: 'Live URL', type: 'url' },
      { name: 'repo_url', label: 'Repo URL', type: 'url' },
      { name: 'figma_url', label: 'Figma URL', type: 'url' },
      published,
    ],
  },
  {
    key: 'categories',
    title: 'Kategori',
    hint: 'Kategori yang masih dipakai project tidak bisa dihapus.',
    summary: (r) => `${r.name} (${r.slug})`,
    fields: [
      { name: 'name', label: 'Nama', max: 40 },
      { name: 'slug', label: 'Slug', max: 40 },
    ],
  },
  {
    key: 'marquee_items',
    title: 'Marquee',
    summary: (r) => r.label,
    fields: [{ name: 'label', label: 'Teks', max: 40 }, published],
  },
  {
    key: 'social_links',
    title: 'Social links',
    hint: 'Email dan WhatsApp diambil dari Site settings, jadi tidak perlu ditambah di sini.',
    summary: (r) => `${r.label} · ${r.url}`,
    fields: [
      {
        name: 'platform',
        label: 'Platform',
        type: 'select',
        options: ['linkedin', 'github', 'instagram', 'behance', 'dribbble', 'other'].map((v) => ({ value: v, label: v })),
      },
      { name: 'url', label: 'URL (https://)', type: 'url' },
      { name: 'label', label: 'Label (untuk screen reader)', max: 40 },
      published,
    ],
  },
]

export const emptyRecord = (resource) =>
  Object.fromEntries(
    resource.fields.map((f) => [
      f.name,
      f.type === 'checkbox' ? false : f.type === 'categories' ? [] : f.name === 'platform' ? 'linkedin' : f.type === 'media' || f.type === 'experience' ? null : f.type === 'crop' ? '50% 50%' : f.name === 'photo_zoom' ? 1 : '',
    ]),
  )
