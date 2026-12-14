import express from 'express'
import rateLimit from 'express-rate-limit'
import { pool } from '../db/pool.js'
import { config } from '../config.js'
import { getContent } from '../lib/content.js'
import { trackSchema } from '../lib/schemas.js'
import { escapeHtml } from '../lib/html.js'

export const router = express.Router()

router.get('/api/content', async (_req, res, next) => {
  try {
    res.set('Cache-Control', 'no-cache')
    res.json(await getContent())
  } catch (error) {
    next(error)
  }
})

// FR-30: contact clicks. No cookie, IP, user agent or other personal data is
// stored; the IP is only used in memory by the rate limiter.
const trackLimiter = rateLimit({ windowMs: 60 * 1000, limit: 20, standardHeaders: 'draft-7', legacyHeaders: false })

router.post(
  '/api/track',
  trackLimiter,
  // sendBeacon posts a Blob; accept JSON sent as text/plain too.
  express.json({ type: ['application/json', 'text/plain'], limit: '1kb' }),
  async (req, res, next) => {
    try {
      const { channel } = trackSchema.parse(req.body)
      await pool.query('INSERT INTO contact_click_events (channel) VALUES ($1)', [channel])
      res.status(204).end()
    } catch (error) {
      next(error)
    }
  },
)

// FR-27
router.get('/robots.txt', (_req, res) => {
  res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${config.siteUrl}/sitemap.xml\n`)
})

router.get('/sitemap.xml', async (_req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT greatest(
         (SELECT max(updated_at) FROM sections), (SELECT max(updated_at) FROM site_settings),
         (SELECT max(updated_at) FROM projects), (SELECT max(updated_at) FROM experiences),
         (SELECT max(updated_at) FROM certificates), (SELECT max(updated_at) FROM services)) AS lastmod`,
    )
    const lastmod = rows[0].lastmod ? new Date(rows[0].lastmod).toISOString().slice(0, 10) : null
    res.type('application/xml').send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
        `  <url><loc>${escapeHtml(config.siteUrl)}/</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>\n</urlset>\n`,
    )
  } catch (error) {
    next(error)
  }
})
