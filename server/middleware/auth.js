import crypto from 'node:crypto'
import { HttpError } from '../lib/errors.js'

export const newCsrfToken = () => crypto.randomBytes(32).toString('hex')

export function requireAdmin(req, _res, next) {
  if (!req.session?.adminId) return next(new HttpError(401, 'Silakan login dulu.'))
  next()
}

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS'])

// Synchronizer-token CSRF check for every admin write (FR-31). The token
// lives in the session and is sent back in the X-CSRF-Token header.
export function requireCsrf(req, _res, next) {
  if (SAFE_METHODS.has(req.method)) return next()
  const expected = req.session?.csrfToken
  const actual = req.get('x-csrf-token')
  if (
    !expected ||
    !actual ||
    actual.length !== expected.length ||
    !crypto.timingSafeEqual(Buffer.from(actual), Buffer.from(expected))
  ) {
    return next(new HttpError(403, 'Token CSRF tidak valid. Muat ulang halaman admin.'))
  }
  next()
}
