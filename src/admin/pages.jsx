import { useEffect, useState } from 'react'
import { api } from './api.js'
import { Btn, Field, FieldInput, Notice, UploadForm, inputClass, useList } from './ui.jsx'

// ── Site settings ────────────────────────────────────────────
const SETTINGS_FIELDS = [
  { name: 'site_title', label: 'Judul situs (tab browser, Google)', max: 70 },
  { name: 'meta_description', label: 'Meta description', type: 'textarea', max: 160 },
  { name: 'logo_text', label: 'Teks logo', max: 60 },
  { name: 'contact_email', label: 'Email kontak (dipakai untuk semua link email)', type: 'email' },
  { name: 'contact_phone', label: 'Nomor telepon E.164, contoh +6281234567890 (link WhatsApp dibuat dari sini)' },
  { name: 'copyright_text', label: 'Copyright', max: 120 },
  { name: 'hero_portrait_id', label: 'Foto hero', type: 'media' },
  { name: 'og_image_id', label: 'Gambar share (Open Graph)', type: 'media' },
  { name: 'cv_media_id', label: 'File CV (PDF, kosong = tombol disembunyikan)', type: 'media', accept: 'pdf' },
]

export function SettingsPage({ media, reloadMedia }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    api('GET', '/api/admin/settings')
      .then((row) => setData(row || {}))
      .catch(setError)
  }, [])

  const save = async () => {
    setBusy(true)
    setError(null)
    setSuccess(null)
    try {
      const payload = Object.fromEntries(SETTINGS_FIELDS.map((f) => [f.name, data[f.name] ?? (f.type === 'media' ? null : '')]))
      setData(await api('PUT', '/api/admin/settings', payload))
      setSuccess('Tersimpan.')
    } catch (e) {
      setError(e)
    } finally {
      setBusy(false)
    }
  }

  if (!data) return <Notice error={error} />
  return (
    <div className="flex max-w-2xl flex-col gap-4">
      <h1 className="font-body text-[26px] font-bold text-heading">Site settings</h1>
      <Notice error={error} success={success} />
      {SETTINGS_FIELDS.map((field) => (
        <Field key={field.name} label={field.label}>
          <FieldInput field={field} value={data[field.name]} onChange={(n, v) => setData((d) => ({ ...d, [n]: v }))} media={media} reloadMedia={reloadMedia} />
        </Field>
      ))}
      <div>
        <Btn disabled={busy} onClick={save}>
          {busy ? 'Menyimpan…' : 'Simpan'}
        </Btn>
      </div>
    </div>
  )
}

// ── Sections (JSONB text) ───────────────────────────────────
const SECTION_TITLES = {
  navbar: 'Navbar',
  hero: 'Hero',
  about: 'About',
  services_intro: 'Services',
  certificates_intro: 'Certificates',
  experience_intro: 'Experience',
  portfolio_intro: 'Portfolio',
  contact_cta: 'Contact CTA',
  footer: 'Footer',
}

const humanize = (key) => key.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase())

/** Renders any text-only JSON object: strings, and arrays of string objects. */
function JsonFields({ value, onChange }) {
  return Object.entries(value).map(([key, v]) => {
    if (Array.isArray(v)) {
      const template = Object.fromEntries(Object.keys(v[0] || {}).map((k) => [k, '']))
      return (
        <fieldset key={key} className="flex flex-col gap-2 rounded-lg border border-black/10 p-3">
          <legend className="px-1 text-[13px] font-semibold text-text/80">{humanize(key)}</legend>
          {v.map((item, i) => (
            <div key={i} className="flex flex-wrap items-end gap-2">
              {Object.entries(item).map(([k, val]) => (
                <label key={k} className="flex min-w-32 flex-1 flex-col gap-1">
                  <span className="text-[12px] text-muted">{k}</span>
                  <input
                    className={inputClass}
                    value={val}
                    onChange={(e) => onChange(key, v.map((it, j) => (j === i ? { ...it, [k]: e.target.value } : it)))}
                  />
                </label>
              ))}
              <Btn variant="ghost" aria-label="Naik" disabled={i === 0} onClick={() => onChange(key, swap(v, i, i - 1))}>
                ▲
              </Btn>
              <Btn variant="danger" onClick={() => onChange(key, v.filter((_, j) => j !== i))}>
                Hapus
              </Btn>
            </div>
          ))}
          {v.length > 0 ? (
            <div>
              <Btn variant="ghost" onClick={() => onChange(key, [...v, template])}>
                + Tambah baris
              </Btn>
            </div>
          ) : null}
        </fieldset>
      )
    }
    const long = String(v).length > 70
    return (
      <Field key={key} label={humanize(key)}>
        {long ? (
          <textarea className={`${inputClass} min-h-24`} value={v} onChange={(e) => onChange(key, e.target.value)} />
        ) : (
          <input className={inputClass} value={v} onChange={(e) => onChange(key, e.target.value)} />
        )}
      </Field>
    )
  })
}

const swap = (list, a, b) => {
  const copy = [...list]
  ;[copy[a], copy[b]] = [copy[b], copy[a]]
  return copy
}

export function SectionsPage() {
  const [rows, reload, loadError] = useList('/api/admin/sections')
  const [key, setKey] = useState('hero')
  const [draft, setDraft] = useState(null)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const row = rows?.find((r) => r.key === key)
    setDraft(row ? { content: row.content, is_published: row.is_published } : null)
  }, [rows, key])

  useEffect(() => {
    setError(null)
    setSuccess(null)
  }, [key])

  const save = async () => {
    setBusy(true)
    setError(null)
    try {
      await api('PUT', `/api/admin/sections/${key}`, draft)
      await reload()
      setSuccess('Tersimpan.')
    } catch (e) {
      setError(e)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex max-w-3xl flex-col gap-4">
      <h1 className="font-body text-[26px] font-bold text-heading">Teks per section</h1>
      <div className="flex flex-wrap gap-2">
        {Object.entries(SECTION_TITLES).map(([k, title]) => (
          <button
            key={k}
            type="button"
            onClick={() => setKey(k)}
            className={`rounded-full border px-3 py-1 text-[13px] font-semibold ${k === key ? 'border-primary bg-primary text-white' : 'border-black/15 bg-white'}`}
          >
            {title}
          </button>
        ))}
      </div>
      <Notice error={error || loadError} success={success} />
      {draft ? (
        <section className="flex flex-col gap-4 rounded-xl border border-black/10 bg-white p-5">
          <label className="flex items-center gap-2 text-[14px]">
            <input type="checkbox" className="size-4 accent-primary" checked={draft.is_published} onChange={(e) => setDraft((d) => ({ ...d, is_published: e.target.checked }))} />
            Tampilkan section ini di website
          </label>
          <JsonFields value={draft.content} onChange={(k, v) => setDraft((d) => ({ ...d, content: { ...d.content, [k]: v } }))} />
          <div>
            <Btn disabled={busy} onClick={save}>
              {busy ? 'Menyimpan…' : 'Simpan'}
            </Btn>
          </div>
        </section>
      ) : rows ? (
        <p className="text-muted">Section ini belum ada di database. Jalankan npm run db:seed.</p>
      ) : null}
    </div>
  )
}

// ── Media library ────────────────────────────────────────────
export function MediaPage({ media, reloadMedia }) {
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  const remove = async (item) => {
    if (!window.confirm('Hapus file ini? Ini tidak bisa dibatalkan.')) return
    setError(null)
    try {
      await api('DELETE', `/api/admin/media/${item.id}`)
      await reloadMedia()
      setSuccess('Terhapus.')
    } catch (e) {
      setError(e)
    }
  }

  const saveAlt = async (item, alt) => {
    if (alt === item.alt) return
    try {
      await api('PATCH', `/api/admin/media/${item.id}`, { alt_text: alt })
      await reloadMedia()
      setSuccess('Alt text disimpan.')
    } catch (e) {
      setError(e)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-body text-[26px] font-bold text-heading">Media</h1>
      <p className="text-[14px] text-muted">
        File yang masih dipakai (foto hero, sertifikat, mockup, CV) tidak bisa dihapus. Untuk mengganti, upload file baru, pilih di item terkait, baru hapus yang lama.
      </p>
      <div className="rounded-xl border border-black/10 bg-white p-4">
        <UploadForm accept="any" onUploaded={reloadMedia} />
      </div>
      <Notice error={error} success={success} />
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-4">
        {media.map((item) => (
          <li key={item.id} className="flex flex-col gap-2 rounded-xl border border-black/10 bg-white p-3">
            {item.mimeType.startsWith('image/') ? (
              <img src={item.url} alt={item.alt} className="aspect-square w-full rounded-md bg-surface object-contain" loading="lazy" />
            ) : (
              <a href={item.url} target="_blank" rel="noreferrer" className="flex aspect-square items-center justify-center rounded-md bg-surface text-[14px] font-semibold text-primary">
                PDF
              </a>
            )}
            <span className="text-[12px] text-muted">
              #{item.id} · {(item.sizeBytes / 1024).toFixed(0)} KB{item.width ? ` · ${item.width}×${item.height}` : ''}
            </span>
            {item.mimeType.startsWith('image/') ? (
              <input className={`${inputClass} text-[13px]`} defaultValue={item.alt} aria-label="Alt text" onBlur={(e) => saveAlt(item, e.target.value)} />
            ) : null}
            <Btn variant="danger" onClick={() => remove(item)}>
              Hapus
            </Btn>
          </li>
        ))}
      </ul>
    </div>
  )
}

// ── Dashboard (PRD section 5 metrics) ────────────────────────
export function DashboardPage() {
  const [stats, , error] = useList('/api/admin/stats')
  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-body text-[26px] font-bold text-heading">Dashboard</h1>
      <Notice error={error} />
      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-xl border border-black/10 bg-white p-5">
          <h2 className="mb-3 font-body text-[17px] font-bold">Update konten per bulan</h2>
          <StatTable rows={stats?.contentUpdates} columns={['month', 'count']} empty="Belum ada perubahan." />
        </section>
        <section className="rounded-xl border border-black/10 bg-white p-5">
          <h2 className="mb-3 font-body text-[17px] font-bold">Klik kontak per bulan</h2>
          <StatTable rows={stats?.contactClicks} columns={['month', 'channel', 'count']} empty="Belum ada klik." />
        </section>
      </div>
    </div>
  )
}

function StatTable({ rows, columns, empty }) {
  if (!rows) return <p className="text-muted">Memuat…</p>
  if (rows.length === 0) return <p className="text-muted">{empty}</p>
  return (
    <table className="w-full text-left text-[14px]">
      <thead>
        <tr>
          {columns.map((c) => (
            <th key={c} className="border-b border-black/10 py-1.5 font-semibold capitalize">
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i}>
            {columns.map((c) => (
              <td key={c} className="border-b border-black/5 py-1.5">
                {row[c]}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
