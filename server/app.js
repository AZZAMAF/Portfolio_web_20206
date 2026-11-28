import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import express from 'express'
import session from 'express-session'
import connectPgSimple from 'connect-pg-simple'
import helmet from 'helmet'
import { config } from './config.js'
import { pool } from './db/pool.js'
import { toHttpError } from './lib/errors.js'
import { getContent } from './lib/content.js'
import { renderIndex } from './lib/html.js'
import { router as publicRouter } from './routes/public.js'
import { router as authRouter } from './routes/auth.js'
import { router as adminRouter } from './routes/admin.js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const distDir = path.join(root, 'dist')

export function createApp({ serveClient = config.isProduction } = {}) {
  const app = express()
  app.disable('x-powered-by')
  // Behind Nginx: req.ip must be the visitor, or the login rate limit locks
  // everyone out after one person's mistakes (FR-33).
  app.set('trust proxy', 1)

  const storageOrigin = /^https?:\/\//.test(config.storage.publicBaseUrl) ? new URL(config.storage.publicBaseUrl).origin : null
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          'script-src': ["'self'", "'unsafe-inline'"], // inline __CONTENT__ payload
          'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          'font-src': ["'self'", 'https://fonts.gstatic.com'],
          'img-src': ["'self'", 'data:', ...(storageOrigin ? [storageOrigin] : [])],
          'connect-src': ["'self'", 'https://formspree.io'],
          'form-action': ["'self'", 'mailto:', 'https://formspree.io'],
          'upgrade-insecure-requests': config.cookieSecure ? [] : null,
        },
      },
      crossOriginEmbedderPolicy: false,
    }),
  )

  app.use(express.json({ limit: '200kb' }))

  const PgStore = connectPgSimple(session)
  app.use(
    session({
      name: 'sid',
      store: new PgStore({ pool, tableName: 'sessions', createTableIfMissing: false }),
      secret: config.sessionSecret,
      resave: false,
      saveUninitialized: false,
      rolling: false,
      cookie: {
        httpOnly: true,
        secure: config.cookieSecure,
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000,
        path: '/',
      },
    }),
  )

  app.use(publicRouter)
  app.use('/api/auth', authRouter)
  app.use('/api/admin', adminRouter)
  app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }))

  if (config.storage.driver === 'local') {
    app.use('/uploads', express.static(path.resolve(config.storage.localDir), { maxAge: '1y', immutable: true }))
  }

  if (serveClient) {
    const indexTemplate = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8')
    const adminHtml = path.join(distDir, 'admin.html')

    app.use('/assets', express.static(path.join(distDir, 'assets'), { maxAge: '1y', immutable: true }))
    app.use(express.static(distDir, { index: false }))

    app.get(['/admin', '/admin/*'], (_req, res) => {
      res.set('X-Robots-Tag', 'noindex')
      res.sendFile(adminHtml)
    })

    app.get('/', async (_req, res, next) => {
      try {
        const content = await getContent()
        res.set('Cache-Control', 'no-cache')
        res.type('html').send(renderIndex(indexTemplate, content, config.siteUrl))
      } catch (error) {
        next(error)
      }
    })
  }

  // eslint-disable-next-line no-unused-vars
  app.use((error, req, res, _next) => {
    const httpError = toHttpError(error)
    if (!httpError) {
      console.error(error)
      return res.status(500).json({ error: 'Terjadi kesalahan di server.' })
    }
    res.status(httpError.status).json({ error: httpError.message, details: httpError.details })
  })

  return app
}
