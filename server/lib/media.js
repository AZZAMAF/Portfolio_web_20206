// FR-32 media pipeline: resize + WebP, upload and insert as a pair, and
// delete the row before the object so RESTRICT protects files in use.
import crypto from 'node:crypto'
import sharp from 'sharp'
import { pool } from '../db/pool.js'
import { deleteObject, putObject, publicUrl } from './storage.js'
import { HttpError } from './errors.js'

export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
export const PDF_TYPE = 'application/pdf'
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024 // same as the DB CHECK
export const MAX_PDF_BYTES = 5 * 1024 * 1024
export const MAX_IMAGE_WIDTH = 1600

const randomKey = (ext) => {
  const month = new Date().toISOString().slice(0, 7)
  return `media/${month}/${crypto.randomUUID()}.${ext}`
}

/**
 * Turns an accepted upload into a stored object plus a `media` row.
 * `file` is { buffer, mimetype, size }. Images are re-encoded to WebP at
 * most 1600px wide; PDFs are stored as they are.
 */
export async function storeMedia(file, altText, db = pool) {
  let body = file.buffer
  let mimeType = file.mimetype
  let width = null
  let height = null
  let ext = 'pdf'

  if (IMAGE_TYPES.includes(file.mimetype)) {
    try {
      const { data, info } = await sharp(file.buffer)
        .rotate() // respect EXIF orientation
        .resize({ width: MAX_IMAGE_WIDTH, withoutEnlargement: true })
        .webp({ quality: 82 })
        .toBuffer({ resolveWithObject: true })
      body = data
      width = info.width
      height = info.height
    } catch {
      throw new HttpError(422, 'File gambar tidak bisa dibaca.')
    }
    mimeType = 'image/webp'
    ext = 'webp'
    if (!altText || !altText.trim()) throw new HttpError(422, 'Gambar wajib punya alt text.')
    if (body.length > MAX_IMAGE_BYTES) {
      throw new HttpError(413, 'Gambar masih lebih dari 2 MB setelah dikompres.')
    }
  } else if (file.mimetype !== PDF_TYPE) {
    throw new HttpError(415, 'Tipe file harus JPEG, PNG, WebP, atau PDF.')
  } else if (!file.buffer.subarray(0, 5).equals(Buffer.from('%PDF-'))) {
    throw new HttpError(415, 'File ini bukan PDF yang valid.')
  }

  const key = randomKey(ext)
  await putObject(key, body, mimeType)
  try {
    const { rows } = await db.query(
      `INSERT INTO media (storage_key, mime_type, size_bytes, width, height, alt_text)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [key, mimeType, body.length, width, height, altText?.trim() || null],
    )
    return rows[0]
  } catch (error) {
    // Upload and insert are a pair: no row means no object.
    await deleteObject(key).catch(() => {})
    throw error
  }
}

export async function deleteMedia(id) {
  // Row first: a media item still referenced anywhere fails here with
  // RESTRICT (23503) and the object stays untouched.
  const { rows } = await pool.query('DELETE FROM media WHERE id = $1 RETURNING storage_key', [id])
  if (!rows[0]) throw new HttpError(404, 'Media tidak ditemukan.')
  await deleteObject(rows[0].storage_key).catch((error) => {
    console.error(`media ${id}: row deleted but object ${rows[0].storage_key} was not`, error)
  })
}

export const toPublicMedia = (row) =>
  row
    ? {
        id: row.id,
        url: publicUrl(row.storage_key),
        mimeType: row.mime_type,
        width: row.width,
        height: row.height,
        alt: row.alt_text || '',
      }
    : null
