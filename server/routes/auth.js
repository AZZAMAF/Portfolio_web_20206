import express from 'express'
import bcrypt from 'bcryptjs'
import rateLimit from 'express-rate-limit'
import { pool } from '../db/pool.js'
import { loginSchema } from '../lib/schemas.js'
import { HttpError } from '../lib/errors.js'
import { newCsrfToken, requireCsrf } from '../middleware/auth.js'

export const router = express.Router()

// In-memory limit (ERD v2, decision 5). Needs `trust proxy` behind Nginx so
// req.ip is the visitor, not Nginx.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Terlalu banyak percobaan login. Coba lagi 15 menit lagi.' },
})

// Compared against when the email does not exist, so both paths cost the
// same bcrypt time and the response time does not reveal valid emails.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12)

const regenerate = (req) => new Promise((resolve, reject) => req.session.regenerate((e) => (e ? reject(e) : resolve())))
const save = (req) => new Promise((resolve, reject) => req.session.save((e) => (e ? reject(e) : resolve())))

router.post('/login', loginLimiter, async (req, res, next) => {
  try {
    const { email, password } = loginSchema.parse(req.body)
    const { rows } = await pool.query('SELECT id, email, password_hash FROM admin_users WHERE email = $1', [email])
    const admin = rows[0]
    const ok = await bcrypt.compare(password, admin ? admin.password_hash : DUMMY_HASH)
    if (!admin || !ok) throw new HttpError(401, 'Email atau password salah.')

    await regenerate(req) // new session ID on login (session fixation)
    req.session.adminId = admin.id
    req.session.csrfToken = newCsrfToken()
    await save(req)
    await pool.query('UPDATE admin_users SET last_login_at = now() WHERE id = $1', [admin.id])
    res.json({ email: admin.email, csrfToken: req.session.csrfToken })
  } catch (error) {
    next(error)
  }
})

router.post('/logout', requireCsrf, (req, res, next) => {
  req.session.destroy((error) => {
    if (error) return next(error)
    res.clearCookie('sid', { path: '/' })
    res.status(204).end()
  })
})

router.get('/me', async (req, res, next) => {
  try {
    if (!req.session.adminId) throw new HttpError(401, 'Belum login.')
    const { rows } = await pool.query('SELECT email FROM admin_users WHERE id = $1', [req.session.adminId])
    if (!rows[0]) throw new HttpError(401, 'Akun tidak ditemukan.')
    res.json({ email: rows[0].email, csrfToken: req.session.csrfToken })
  } catch (error) {
    next(error)
  }
})
