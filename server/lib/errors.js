export class HttpError extends Error {
  constructor(status, message, details) {
    super(message)
    this.status = status
    this.details = details
  }
}

// Maps Postgres constraint errors to friendly API errors.
export function toHttpError(error) {
  if (error instanceof HttpError) return error
  if (error?.name === 'ZodError') {
    return new HttpError(422, 'Data tidak valid.', error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })))
  }
  if (error?.code === 'LIMIT_FILE_SIZE') return new HttpError(413, 'File terlalu besar.')
  switch (error?.code) {
    case '23503':
      return new HttpError(409, 'Data ini masih dipakai di tempat lain. Pindahkan atau ganti dulu referensinya.')
    case '23505':
      return new HttpError(409, 'Nilai ini sudah dipakai (harus unik).', [{ path: error.constraint, message: error.detail }])
    case '23514':
      return new HttpError(422, 'Data melanggar aturan database.', [{ path: error.constraint, message: error.message }])
    case '23502':
      return new HttpError(422, `Kolom ${error.column} wajib diisi.`)
    case '22P02':
    case '22007':
    case '22008':
      return new HttpError(422, 'Format data tidak valid.')
    default:
      return null
  }
}
