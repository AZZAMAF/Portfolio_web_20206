import { useState } from 'react'
import { api } from './api.js'
import { emptyRecord } from './resources.js'
import { Btn, Field, FieldInput, Notice, useList } from './ui.jsx'

const pick = (resource, row) =>
  Object.fromEntries(resource.fields.map((f) => [f.name, row[f.name] ?? (f.type === 'categories' ? [] : f.type === 'checkbox' ? false : null)]))

export default function ResourcePage({ resource, media, reloadMedia }) {
  const [rows, reload, loadError] = useList(`/api/admin/${resource.key}`)
  const needsCategories = resource.fields.some((f) => f.type === 'categories')
  const needsExperiences = resource.fields.some((f) => f.type === 'experience')
  const [categories] = useList(needsCategories ? '/api/admin/categories' : null)
  const [experiences] = useList(needsExperiences ? '/api/admin/experiences' : null)
  const [editing, setEditing] = useState(null) // { id|null, data }
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [busy, setBusy] = useState(false)

  const run = async (fn, message) => {
    setBusy(true)
    setError(null)
    setSuccess(null)
    try {
      await fn()
      await reload()
      setSuccess(message)
      return true
    } catch (e) {
      setError(e)
      return false
    } finally {
      setBusy(false)
    }
  }

  const save = async () => {
    const { id, data } = editing
    const ok = await run(
      () => (id ? api('PUT', `/api/admin/${resource.key}/${id}`, data) : api('POST', `/api/admin/${resource.key}`, data)),
      'Tersimpan. Website sudah memakai versi baru.',
    )
    if (ok) setEditing(null)
  }

  const remove = (row) => {
    if (!window.confirm(`Hapus "${resource.summary(row)}"? Ini tidak bisa dibatalkan.`)) return
    run(() => api('DELETE', `/api/admin/${resource.key}/${row.id}`), 'Terhapus.')
  }

  const move = (index, delta) => {
    const ids = rows.map((r) => r.id)
    const [id] = ids.splice(index, 1)
    ids.splice(index + delta, 0, id)
    run(() => api('POST', `/api/admin/${resource.key}/reorder`, { ids }), 'Urutan disimpan.')
  }

  const togglePublished = (row) =>
    run(() => api('PUT', `/api/admin/${resource.key}/${row.id}`, { ...pick(resource, row), is_published: !row.is_published }), 'Tersimpan.')

  const hasPublish = resource.fields.some((f) => f.name === 'is_published')

  return (
    <div className="flex flex-col gap-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-body text-[26px] font-bold text-heading">{resource.title}</h1>
          {resource.hint ? <p className="text-[14px] text-muted">{resource.hint}</p> : null}
        </div>
        <Btn onClick={() => setEditing({ id: null, data: emptyRecord(resource) })}>+ Tambah</Btn>
      </header>

      <Notice error={error || loadError} success={success} />

      {editing ? (
        <section className="flex flex-col gap-4 rounded-xl border border-black/10 bg-white p-5 shadow-sm">
          <h2 className="font-body text-[18px] font-bold">{editing.id ? 'Edit' : 'Tambah baru'}</h2>
          {resource.fields.filter((field) => field.type !== 'hidden').map((field) => (
            <Field key={field.name} label={field.label}>
              <FieldInput
                field={field}
                value={editing.data[field.name]}
                onChange={(name, value) => setEditing((e) => ({ ...e, data: { ...e.data, [name]: value } }))}
                media={media}
                reloadMedia={reloadMedia}
                categories={categories || []}
                experiences={experiences || []}
                record={editing.data}
              />
            </Field>
          ))}
          <div className="flex gap-2">
            <Btn disabled={busy} onClick={save}>
              {busy ? 'Menyimpan…' : 'Simpan'}
            </Btn>
            <Btn variant="ghost" onClick={() => setEditing(null)}>
              Batal
            </Btn>
          </div>
        </section>
      ) : null}

      {!rows ? (
        <p className="text-muted">Memuat…</p>
      ) : rows.length === 0 ? (
        <p className="text-muted">Belum ada data.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-black/5 rounded-xl border border-black/10 bg-white">
          {rows.map((row, index) => (
            <li key={row.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
              <div className="flex flex-col">
                <button type="button" aria-label="Naik" className="px-1 text-[12px] disabled:opacity-25" disabled={busy || index === 0} onClick={() => move(index, -1)}>
                  ▲
                </button>
                <button type="button" aria-label="Turun" className="px-1 text-[12px] disabled:opacity-25" disabled={busy || index === rows.length - 1} onClick={() => move(index, 1)}>
                  ▼
                </button>
              </div>
              <span className="min-w-0 flex-1 truncate text-[15px]">{resource.summary(row)}</span>
              {hasPublish ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => togglePublished(row)}
                  className={`rounded-full px-2.5 py-0.5 text-[12px] font-semibold ${row.is_published ? 'bg-green-100 text-green-800' : 'bg-black/5 text-muted'}`}
                  title="Klik untuk mengubah"
                >
                  {row.is_published ? 'Published' : 'Draft'}
                </button>
              ) : null}
              <Btn variant="ghost" onClick={() => setEditing({ id: row.id, data: pick(resource, row) })}>
                Edit
              </Btn>
              <Btn variant="danger" disabled={busy} onClick={() => remove(row)}>
                Hapus
              </Btn>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
