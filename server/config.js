import 'dotenv/config'

const env = process.env

function required(name) {
  const value = env[name]
  if (!value) throw new Error(`Missing required env var ${name} (see .env.example)`)
  return value
}

const isProduction = env.NODE_ENV === 'production'

export const config = {
  isProduction,
  port: Number(env.PORT || 3000),
  databaseUrl: required('DATABASE_URL'),
  // Neon needs TLS; a local Postgres usually has none.
  databaseSsl: env.DATABASE_SSL ? env.DATABASE_SSL === 'true' : isProduction,
  sessionSecret: isProduction ? required('SESSION_SECRET') : env.SESSION_SECRET || 'dev-only-secret',
  // Cookies are Secure in production. Set COOKIE_SECURE=false only for a
  // local production build served over plain http.
  cookieSecure: env.COOKIE_SECURE ? env.COOKIE_SECURE === 'true' : isProduction,
  siteUrl: (env.SITE_URL || `http://localhost:${env.PORT || 3000}`).replace(/\/$/, ''),
  storage: {
    driver: env.STORAGE_DRIVER || 'local', // 'local' | 's3'
    publicBaseUrl: (env.STORAGE_PUBLIC_BASE_URL || '/uploads').replace(/\/$/, ''),
    localDir: env.UPLOAD_DIR || 'uploads',
    bucket: env.S3_BUCKET,
    region: env.S3_REGION,
    endpoint: env.S3_ENDPOINT, // optional, for R2 or another S3-compatible store
  },
  formspreeEndpoint: env.FORMSPREE_ENDPOINT || '',
}
