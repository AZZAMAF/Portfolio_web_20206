import express from 'express'
import multer from 'multer'
import { z } from 'zod'
import { pool, withTransaction } from '../db/pool.js'
import { resources, sectionSchemas, SECTION_KEYS, settingsSchema } from '../lib/schemas.js'
import { HttpError } from '../lib/errors.js'
import { deleteMedia, IMAGE_TYPES, MAX_PDF_BYTES, PDF_TYPE, storeMedia, toPublicMedia } from '../lib/media.js'
import { requireAdmin, requireCsrf } from '../middleware/auth.js'
import { auditWrites } from '../middleware/audit.js'

export const router = express.Router()
router.use(requireAdmin, requireCsrf, auditWrites)

const audit = (res, entity, action, entityId = null) => {
  res.locals.audit = { entity, action, entityId }
}
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next)
const idParam = (req) => z.coerce.number().int().positive().parse(req.params.id)

// ── Site settings ────────────────────────────────────────────
router.get('/settings', wrap(async (_req, res) => {
  const { rows } = await pool.query('SELECT * FROM site_settings WHERE id = 1')
  res.json(rows[0] || null)
}))

router.put('/settings', wrap(async (req, res) => {
  const data = settingsSchema.parse(req.body)
  const cols = Object.keys(data)
  const { rows } = await pool.query(
    `INSERT INTO site_settings (id, ${cols.join(', ')}) VALUES (1, ${cols.map((_, i) => `$${i + 1}`).join(', ')})
     ON CONFLICT (id) DO UPDATE SET ${cols.map((c) => `${c} = EXCLUDED.${c}`).join(', ')}
     RETURNING *`,
    Object.values(data),
  )
  audit(res, 'site_settings', 'update', 1)
  res.json(rows[0])
}))

// ── Sections (JSONB, text only) ──────────────────────────────
router.get('/sections', wrap(async (_req, res) => {
  const { rows } = await pool.query('SELECT * FROM sections ORDER BY id')
  res.json(rows)
}))

router.put('/sections/:key', wrap(async (req, res) => {
  const key = z.enum(SECTION_KEYS).parse(req.params.key)
  const body = z.object({ content: z.record(z.any()), is_published: z.boolean().default(true) }).parse(req.body)
  const content = sectionSchemas[key].parse(body.content)
  const { rows } = await pool.query(
    `INSERT INTO sections (key, content, is_published) VALUES ($1, $2, $3)
     ON CONFLICT (key) DO UPDATE SET content = EXCLUDED.content, is_published = EXCLUDED.is_published
     RETURNING *`,
    [key, content, body.is_published],
  )
  audit(res, 'sections', 'update', rows[0].id)
  res.json(rows[0])
}))

// ── Media (FR-32) ────────────────────────────────────────────
// Type and size are checked by multer while the upload streams in, so an
// oversized file is cut off at the limit instead of being received in full.
// Raw images may be up to 5 MB before resizing (phone photos); what is
// stored must still fit the 2 MB image CHECK, which storeMedia enforces.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_PDF_BYTES, files: 1, fields: 5 },
  fileFilter: (_req, file, cb) => {
    if ([...IMAGE_TYPES, PDF_TYPE].includes(file.mimetype)) return cb(null, true)
    cb(new HttpError(415, 'Tipe file harus JPEG, PNG, WebP, atau PDF.'))
  },
})

router.post('/media', upload.single('file'), wrap(async (req, res) => {
  if (!req.file) throw new HttpError(422, 'Pilih file dulu.')
  const row = await storeMedia(req.file, req.body.alt_text)
  audit(res, 'media', 'create', row.id)
  res.status(201).json(toPublicMedia(row))
}))

router.get('/media', wrap(async (_req, res) => {
  const { rows } = await pool.query('SELECT * FROM media ORDER BY id DESC')
  res.json(rows.map((row) => ({ ...toPublicMedia(row), sizeBytes: row.size_bytes, createdAt: row.created_at })))
}))

router.patch('/media/:id', wrap(async (req, res) => {
  const id = idParam(req)
  const { alt_text } = z.object({ alt_text: z.string().trim().max(200) }).parse(req.body)
  const { rows } = await pool.query('UPDATE media SET alt_text = $2 WHERE id = $1 RETURNING *', [id, alt_text || null])
  if (!rows[0]) throw new HttpError(404, 'Media tidak ditemukan.')
  audit(res, 'media', 'update', id)
  res.json(toPublicMedia(rows[0]))
}))

router.delete('/media/:id', wrap(async (req, res) => {
  const id = idParam(req)
  await deleteMedia(id)
  audit(res, 'media', 'delete', id)
  res.status(204).end()
}))

// ── Stats (PRD section 5 metrics) ────────────────────────────
router.get('/stats', wrap(async (_req, res) => {
  const [updates, clicks] = await Promise.all([
    pool.query(`SELECT to_char(date_trunc('month', changed_at), 'YYYY-MM') AS month, count(*)::int AS count
                FROM content_audit_log GROUP BY 1 ORDER BY 1 DESC LIMIT 12`),
    pool.query(`SELECT to_char(date_trunc('month', created_at), 'YYYY-MM') AS month, channel, count(*)::int AS count
                FROM contact_click_events GROUP BY 1, 2 ORDER BY 1 DESC, 2 LIMIT 120`),
  ])
  res.json({ contentUpdates: updates.rows, contactClicks: clicks.rows })
}))

// ── Generic list resources ───────────────────────────────────
// Table names come only from the `resources` allow-list, never from input.
const resourceParam = (req) => {
  const name = req.params.resource
  if (!Object.hasOwn(resources, name)) throw new HttpError(404, 'Resource tidak dikenal.')
  return [name, resources[name]]
}

async function checkPublishedLimit(db, name, def, id, data) {
  if (!def.maxPublished || !data.is_published) return
  const { rows } = await db.query(`SELECT count(*)::int AS n FROM ${name} WHERE is_published AND id <> $1`, [id ?? 0])
  if (rows[0].n >= def.maxPublished) {
    throw new HttpError(422, `Maksimal ${def.maxPublished} item yang boleh tampil. Sembunyikan salah satu dulu.`)
  }
}

async function setProjectCategories(db, projectId, categoryIds) {
  await db.query('DELETE FROM project_categories WHERE project_id = $1', [projectId])
  if (categoryIds.length) {
    await db.query(
      `INSERT INTO project_categories (project_id, category_id)
       SELECT $1, unnest($2::bigint[]) ON CONFLICT DO NOTHING`,
      [projectId, categoryIds],
    )
  }
}

const splitData = (def, data) => {
  const columns = { ...data }
  const extra = {}
  for (const key of def.virtual || []) {
    extra[key] = columns[key]
    delete columns[key]
  }
  return [columns, extra]
}

const listSql = (name) =>
  name === 'projects'
    ? `SELECT p.*, coalesce(array_agg(pc.category_id) FILTER (WHERE pc.category_id IS NOT NULL), '{}') AS category_ids
       FROM projects p LEFT JOIN project_categories pc ON pc.project_id = p.id
       GROUP BY p.id ORDER BY p.sort_order, p.id`
    : `SELECT * FROM ${name} ORDER BY sort_order, id`

router.get('/:resource', wrap(async (req, res) => {
  const [name] = resourceParam(req)
  const { rows } = await pool.query(listSql(name))
  res.json(rows)
}))

router.post('/:resource/reorder', wrap(async (req, res) => {
  const [name] = resourceParam(req)
  const { ids } = z.object({ ids: z.array(z.coerce.number().int().positive()).min(1) }).parse(req.body)
  await withTransaction(async (db) => {
    const { rowCount } = await db.query(
      `UPDATE ${name} t SET sort_order = o.ord
       FROM unnest($1::bigint[]) WITH ORDINALITY AS o(id, ord) WHERE t.id = o.id`,
      [ids],
    )
    if (rowCount !== ids.length) throw new HttpError(422, 'Daftar urutan tidak cocok dengan data.')
  })
  audit(res, name, 'reorder')
  res.status(204).end()
}))

router.post('/:resource', wrap(async (req, res) => {
  const [name, def] = resourceParam(req)
  const [columns, extra] = splitData(def, def.schema.parse(req.body))
  const row = await withTransaction(async (db) => {
    await checkPublishedLimit(db, name, def, null, columns)
    const cols = Object.keys(columns)
    const { rows } = await db.query(
      `INSERT INTO ${name} (${cols.join(', ')}, sort_order)
       VALUES (${cols.map((_, i) => `$${i + 1}`).join(', ')}, (SELECT coalesce(max(sort_order), 0) + 1 FROM ${name}))
       RETURNING *`,
      Object.values(columns),
    )
    if (name === 'projects') await setProjectCategories(db, rows[0].id, extra.category_ids)
    return { ...rows[0], ...extra }
  })
  audit(res, name, 'create', row.id)
  res.status(201).json(row)
}))

router.put('/:resource/:id', wrap(async (req, res) => {
  const [name, def] = resourceParam(req)
  const id = idParam(req)
  const [columns, extra] = splitData(def, def.schema.parse(req.body))
  const row = await withTransaction(async (db) => {
    await checkPublishedLimit(db, name, def, id, columns)
    const cols = Object.keys(columns)
    const { rows } = await db.query(
      `UPDATE ${name} SET ${cols.map((c, i) => `${c} = $${i + 2}`).join(', ')} WHERE id = $1 RETURNING *`,
      [id, ...Object.values(columns)],
    )
    if (!rows[0]) throw new HttpError(404, 'Data tidak ditemukan.')
    if (name === 'projects') await setProjectCategories(db, id, extra.category_ids)
    return { ...rows[0], ...extra }
  })
  audit(res, name, 'update', id)
  res.json(row)
}))

router.delete('/:resource/:id', wrap(async (req, res) => {
  const [name] = resourceParam(req)
  const id = idParam(req)
  const { rowCount } = await pool.query(`DELETE FROM ${name} WHERE id = $1`, [id])
  if (!rowCount) throw new HttpError(404, 'Data tidak ditemukan.')
  audit(res, name, 'delete', id)
  res.status(204).end()
}))
