import { useEffect, useState } from 'react'
import { api, describeError } from './api.js'

export const inputClass =
  'w-full rounded-lg border border-black/15 bg-white px-3 py-2 font-body text-[15px] text-text focus:border-primary focus:outline-2 focus:outline-primary/30'

export function Btn({ variant = 'primary', className = '', ...props }) {
  const styles = {
    primary: 'bg-primary text-white hover:bg-primary-dark',
    ghost: 'border border-black/15 bg-white text-text hover:bg-black/5',
    danger: 'border border-error/40 bg-white text-error hover:bg-error/10',
  }
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 font-body text-[14px] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${styles[variant]} ${className}`}
      {...props}
    />
  )
}

export function Notice({ error, success }) {
  if (!error && !success) return null
  return (
    <p
      role={error ? 'alert' : 'status'}
      className={`rounded-lg px-3 py-2 text-[14px] whitespace-pre-line ${error ? 'bg-error/10 text-error' : 'bg-green-50 text-green-800'}`}
    >
      {error ? describeError(error) : success}
    </p>
  )
}

export function Field({ label, hint, children }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[13px] font-semibold text-text/80">{label}</span>
      {children}
      {hint ? <span className="text-[12px] text-muted">{hint}</span> : null}
    </label>
  )
}

/** Controlled input for one field definition from resources.js. */
export function FieldInput({ field, value, onChange, media, categories, experiences, reloadMedia, record }) {
  const set = (v) => onChange(field.name, v)
  switch (field.type) {
    case 'textarea':
      return <textarea className={`${inputClass} min-h-28`} value={value ?? ''} maxLength={field.max} onChange={(e) => set(e.target.value)} />
    case 'checkbox':
      return (
        <span className="flex items-center gap-2">
          <input type="checkbox" className="size-4 accent-primary" checked={Boolean(value)} onChange={(e) => set(e.target.checked)} />
          <span className="text-[14px]">{field.checkboxLabel || 'Ya'}</span>
        </span>
      )
    case 'date':
      return <input type="date" className={inputClass} value={value ?? ''} onChange={(e) => set(e.target.value)} />
    case 'number':
      return <input type="number" className={inputClass} value={value ?? ''} onChange={(e) => set(e.target.value === '' ? '' : Number(e.target.value))} />
    case 'select':
      return (
        <select className={inputClass} value={value ?? ''} onChange={(e) => set(e.target.value)}>
          {field.options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      )
    case 'experience':
      return (
        <select className={inputClass} value={value ?? ''} onChange={(e) => set(e.target.value ? Number(e.target.value) : null)}>
          <option value="">Tidak ada (link ke section Experience)</option>
          {experiences.map((x) => (
            <option key={x.id} value={x.id}>
              {x.role}
              {x.is_published ? '' : ' (draft)'}
            </option>
          ))}
        </select>
      )
    case 'categories':
      return (
        <span className="flex flex-wrap gap-2">
          {categories.map((c) => {
            const checked = (value || []).includes(c.id)
            return (
              <label key={c.id} className={`cursor-pointer rounded-full border px-3 py-1 text-[13px] ${checked ? 'border-primary bg-primary text-white' : 'border-black/15'}`}>
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={checked}
                  onChange={() => set(checked ? value.filter((id) => id !== c.id) : [...(value || []), c.id])}
                />
                {c.name}
              </label>
            )
          })}
          {categories.length === 0 ? <span className="text-[13px] text-muted">Belum ada kategori.</span> : null}
        </span>
      )
    case 'crop': {
      const image = media.find((m) => m.id === record?.[field.imageField])
      return (
        <CropEditor
          focus={value}
          zoom={record?.[field.zoomField]}
          image={image}
          onFocus={set}
          onZoom={(z) => onChange(field.zoomField, z)}
        />
      )
    }
    case 'media':
      return <MediaPicker value={value} onChange={set} media={media} accept={field.accept} reloadMedia={reloadMedia} />
    default:
      return <input type={field.type || 'text'} className={inputClass} value={value ?? ''} maxLength={field.max} onChange={(e) => set(e.target.value)} />
  }
}

const isImage = (m) => m.mimeType?.startsWith('image/')

const parseFocus = (value) => {
  const match = /^(\d{1,3})% (\d{1,3})%$/.exec(value || '')
  return match ? [Number(match[1]), Number(match[2])] : [50, 50]
}
const clampPct = (n) => Math.round(Math.min(100, Math.max(0, n)))

/** CSS for a photo cropped by focus point + zoom, the same on the site and in the admin. */
export const cropStyle = (position, zoom) => ({ objectPosition: position, transform: `scale(${zoom})`, transformOrigin: position })

/**
 * Crop editor: a frame shaped like the card photo. Drag the photo to choose
 * what shows, use the slider to zoom in, arrow keys nudge it. A phone-shaped
 * preview shows the same crop on the narrower card.
 */
export function CropEditor({ focus, zoom, image, onFocus, onZoom }) {
  const [drag, setDrag] = useState(null) // { px, py, x, y, w, h }
  const [x, y] = parseFocus(focus)
  const z = Math.min(3, Math.max(1, Number(zoom) || 1))
  if (!image) return <span className="text-[13px] text-muted">Pilih foto dulu, lalu atur crop-nya di sini.</span>

  const setPoint = (nx, ny) => onFocus(`${clampPct(nx)}% ${clampPct(ny)}%`)
  const position = `${x}% ${y}%`

  return (
    <div className="flex flex-wrap items-start gap-5">
      <div className="flex flex-col gap-2">
        {/* Pointer events, not click: a click on the field label is forwarded here as a click */}
        <button
          type="button"
          className={`relative block aspect-[5/4] w-[min(420px,80vw)] touch-none overflow-hidden rounded-[14px] border border-black/10 p-0 ${drag ? 'cursor-grabbing' : 'cursor-grab'}`}
          aria-label={`Crop foto: posisi ${position}, zoom ${z.toFixed(1)}x. Geser fotonya, atau pakai tombol panah.`}
          onPointerDown={(event) => {
            const rect = event.currentTarget.getBoundingClientRect()
            event.currentTarget.setPointerCapture(event.pointerId)
            setDrag({ px: event.clientX, py: event.clientY, x, y, w: rect.width, h: rect.height })
          }}
          onPointerMove={(event) => {
            if (!drag) return
            // Dragging right shows more of the left side, so the focus moves left
            const dx = ((event.clientX - drag.px) / drag.w) * 100 / z
            const dy = ((event.clientY - drag.py) / drag.h) * 100 / z
            setPoint(drag.x - dx, drag.y - dy)
          }}
          onPointerUp={() => setDrag(null)}
          onPointerCancel={() => setDrag(null)}
          onKeyDown={(event) => {
            const step = event.shiftKey ? 10 : 2
            const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }
            const move = moves[event.key]
            if (!move) return
            event.preventDefault()
            setPoint(x + move[0], y + move[1])
          }}
        >
          <img
            src={image.url}
            alt=""
            draggable="false"
            className="pointer-events-none size-full select-none object-cover"
            style={cropStyle(position, z)}
          />
          {/* rule-of-thirds guides while dragging */}
          {drag ? (
            <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,transparent_33.2%,rgba(255,255,255,0.6)_33.3%,transparent_33.5%,transparent_66.5%,rgba(255,255,255,0.6)_66.6%,transparent_66.8%),linear-gradient(to_bottom,transparent_33.2%,rgba(255,255,255,0.6)_33.3%,transparent_33.5%,transparent_66.5%,rgba(255,255,255,0.6)_66.6%,transparent_66.8%)]" />
          ) : null}
        </button>
        <div className="flex items-center gap-3 text-[13px] text-text/80">
          <span>Zoom</span>
          <input
            type="range"
            min="1"
            max="3"
            step="0.05"
            value={z}
            onChange={(event) => onZoom(Number(event.target.value))}
            className="w-48 accent-primary"
            aria-label="Zoom foto"
          />
          <span className="w-10 tabular-nums">{z.toFixed(1)}x</span>
          <Btn
            variant="ghost"
            onClick={() => {
              onFocus('50% 50%')
              onZoom(1)
            }}
          >
            Reset
          </Btn>
        </div>
      </div>
      <div className="flex flex-col gap-1 text-[12px] text-muted">
        <span>Di HP:</span>
        <span className="block aspect-[4/3] w-40 overflow-hidden rounded-[10px] border border-black/10">
          <img src={image.url} alt="" className="size-full object-cover" style={cropStyle(position, z)} />
        </span>
        <span className="max-w-44">Kotak besar = tampilan di desktop. Geser fotonya pakai mouse, atur zoom pakai slider.</span>
      </div>
    </div>
  )
}

/** Pick an existing media item or upload a new one in place. */
export function MediaPicker({ value, onChange, media, accept = 'image', reloadMedia }) {
  const [open, setOpen] = useState(false)
  const selected = media.find((m) => m.id === value)
  const options = media.filter((m) => (accept === 'pdf' ? !isImage(m) : isImage(m)))

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-3">
        {selected ? (
          isImage(selected) ? (
            <img src={selected.url} alt={selected.alt} className="size-16 rounded-md border border-black/10 object-cover" />
          ) : (
            <a href={selected.url} target="_blank" rel="noreferrer" className="text-[14px] text-primary underline">
              PDF #{selected.id}
            </a>
          )
        ) : (
          <span className="text-[14px] text-muted">Belum dipilih</span>
        )}
        <Btn variant="ghost" onClick={() => setOpen((o) => !o)}>
          {open ? 'Tutup' : 'Pilih / upload'}
        </Btn>
        {selected ? (
          <Btn variant="ghost" onClick={() => onChange(null)}>
            Kosongkan
          </Btn>
        ) : null}
      </div>
      {open ? (
        <div className="flex flex-col gap-3 rounded-lg border border-black/10 bg-surface/50 p-3">
          <UploadForm
            accept={accept}
            onUploaded={async (item) => {
              await reloadMedia()
              onChange(item.id)
              setOpen(false)
            }}
          />
          <div className="grid max-h-64 grid-cols-[repeat(auto-fill,minmax(80px,1fr))] gap-2 overflow-y-auto">
            {options.map((m) => (
              <button
                key={m.id}
                type="button"
                title={m.alt || `#${m.id}`}
                onClick={() => {
                  onChange(m.id)
                  setOpen(false)
                }}
                className={`overflow-hidden rounded-md border-2 ${m.id === value ? 'border-primary' : 'border-transparent'}`}
              >
                {isImage(m) ? <img src={m.url} alt={m.alt} className="aspect-square w-full object-cover" /> : <span className="block p-2 text-[12px]">PDF #{m.id}</span>}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  )
}

export function UploadForm({ accept = 'image', onUploaded }) {
  const [file, setFile] = useState(null)
  const [alt, setAlt] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const pdf = accept === 'pdf' || file?.type === 'application/pdf'

  const submit = async () => {
    setBusy(true)
    setError(null)
    try {
      const form = new FormData()
      form.append('alt_text', alt)
      form.append('file', file)
      const item = await api('POST', '/api/admin/media', form)
      setFile(null)
      setAlt('')
      await onUploaded(item)
    } catch (e) {
      setError(e)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-end gap-2">
        <input
          type="file"
          accept={accept === 'pdf' ? 'application/pdf' : accept === 'any' ? 'image/jpeg,image/png,image/webp,application/pdf' : 'image/jpeg,image/png,image/webp'}
          onChange={(e) => setFile(e.target.files[0] || null)}
          className="text-[13px]"
        />
        {!pdf ? <input className={`${inputClass} max-w-xs`} placeholder="Alt text (wajib untuk gambar)" value={alt} onChange={(e) => setAlt(e.target.value)} /> : null}
        <Btn disabled={!file || busy || (!pdf && !alt.trim())} onClick={submit}>
          {busy ? 'Mengupload…' : 'Upload'}
        </Btn>
      </div>
      <span className="text-[12px] text-muted">JPEG/PNG/WebP maks 5 MB (dikompres ke WebP ≤ 1600 px), PDF maks 5 MB.</span>
      <Notice error={error} />
    </div>
  )
}

/** Loads a list endpoint; returns [data, reload, error]. */
export function useList(path) {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const reload = async () => {
    if (!path) return
    try {
      setData(await api('GET', path))
      setError(null)
    } catch (e) {
      setError(e)
    }
  }
  useEffect(() => {
    reload()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path])
  return [data, reload, error]
}
