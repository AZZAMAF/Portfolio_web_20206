// Integration tests against a real Postgres (DATABASE_URL). Run after
// `npm run db:migrate && npm run db:seed` with ADMIN_EMAIL/ADMIN_PASSWORD set.
import { after, before, describe, test } from 'node:test'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import { createApp } from '../app.js'
import { pool } from '../db/pool.js'
import { renderIndex, serializeForScript } from '../lib/html.js'

let server
let base
let cookie = ''
let csrf = ''

async function api(method, path, { body, headers = {}, raw } = {}) {
  const init = { method, headers: { ...headers, cookie } }
  if (raw) init.body = raw
  else if (body !== undefined) {
    init.body = JSON.stringify(body)
    init.headers['content-type'] = 'application/json'
  }
  const res = await fetch(base + path, init)
  const setCookie = res.headers.get('set-cookie')
  if (setCookie) cookie = setCookie.split(';')[0]
  const text = await res.text()
  return { status: res.status, body: text && res.headers.get('content-type')?.includes('json') ? JSON.parse(text) : text }
}
const admin = (method, path, opts = {}) => api(method, path, { ...opts, headers: { 'x-csrf-token': csrf, ...opts.headers } })

before(async () => {
  server = createApp({ serveClient: false }).listen(0)
  base = `http://127.0.0.1:${server.address().port}`
})
after(async () => {
  server.close()
  await pool.end()
})

describe('public', () => {
  test('GET /api/content returns seeded content without drafts', async () => {
    const { status, body } = await api('GET', '/api/content')
    assert.equal(status, 200)
    assert.equal(body.sections.navbar.brand_first, 'Azzam')
    assert.equal(body.services.length, 3)
    assert.ok(body.site.heroPortrait.url.endsWith('.webp'))
    assert.equal(body.site.whatsappUrl, 'https://wa.me/6281319329015')
    assert.ok(body.experiences.length >= 2, 'seeded experiences are published, with or without a date')
    assert.ok(body.sections.certificates_intro, 'certificates section is published')
    assert.ok(body.certificates.length >= 1, 'seeded certificates are published as text cards')
  })

  test('no template leftovers in seeded content', async () => {
    const { body } = await api('GET', '/api/content')
    assert.doesNotMatch(JSON.stringify(body), /Jayesh|\+91|ineTrade|Awsome|TODO/)
  })

  test('robots.txt and sitemap.xml', async () => {
    assert.match((await api('GET', '/robots.txt')).body, /Disallow: \/admin/)
    assert.match((await api('GET', '/sitemap.xml')).body, /<urlset/)
  })

  test('POST /api/track accepts a beacon and rejects unknown channels', async () => {
    const ok = await api('POST', '/api/track', { raw: JSON.stringify({ channel: 'email' }), headers: { 'content-type': 'text/plain' } })
    assert.equal(ok.status, 204)
    const bad = await api('POST', '/api/track', { body: { channel: 'fax' } })
    assert.equal(bad.status, 422)
  })
})

describe('FR-21 escaping', () => {
  test('CMS text cannot close the script tag', () => {
    const json = serializeForScript({ t: '</script><script>alert(1)</script>\u2028' })
    assert.doesNotMatch(json, /<\/script>/i)
    assert.doesNotMatch(json, /\u2028/)
    assert.deepEqual(JSON.parse(json), { t: '</script><script>alert(1)</script>\u2028' })
  })

  test('renderIndex injects payload and escaped meta', () => {
    const html = renderIndex(
      '<head><title>x</title><!--app-head--></head><body><!--app-content--></body>',
      { site: { title: 'A "B" <C>', metaDescription: 'd', heroPortrait: null, ogImage: null } },
      'https://example.com',
    )
    assert.match(html, /<title>A &quot;B&quot; &lt;C&gt;<\/title>/)
    assert.match(html, /window.__CONTENT__=/)
  })
})

describe('auth (FR-31)', () => {
  test('admin API needs a session', async () => {
    assert.equal((await api('GET', '/api/admin/settings')).status, 401)
  })

  test('wrong password is rejected', async () => {
    const res = await api('POST', '/api/auth/login', { body: { email: process.env.ADMIN_EMAIL, password: 'wrong-password' } })
    assert.equal(res.status, 401)
  })

  test('login sets an httpOnly SameSite=Lax cookie and rotates the session id', async () => {
    cookie = 'sid=s%3Afixated.session'
    const res = await fetch(`${base}/api/auth/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', cookie },
      body: JSON.stringify({ email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD }),
    })
    assert.equal(res.status, 200)
    const setCookie = res.headers.get('set-cookie')
    assert.match(setCookie, /HttpOnly/)
    assert.match(setCookie, /SameSite=Lax/)
    cookie = setCookie.split(';')[0]
    assert.notEqual(cookie, 'sid=s%3Afixated.session')
    csrf = (await res.json()).csrfToken
    assert.ok(csrf)
  })

  test('writes without the CSRF token are refused', async () => {
    const res = await api('POST', '/api/admin/marquee_items', { body: { label: 'X' } })
    assert.equal(res.status, 403)
  })
})

describe('admin CRUD (FR-25, FR-28)', () => {
  test('create, update, reorder and delete a marquee item, with audit rows', async () => {
    const before = (await pool.query('SELECT count(*)::int AS n FROM content_audit_log')).rows[0].n
    const created = await admin('POST', '/api/admin/marquee_items', { body: { label: 'TESTING', is_published: true } })
    assert.equal(created.status, 201)
    const content = await api('GET', '/api/content')
    assert.ok(content.body.marquee.includes('TESTING'), 'cache cleared after write')

    const updated = await admin('PUT', `/api/admin/marquee_items/${created.body.id}`, { body: { label: 'TESTED', is_published: false } })
    assert.equal(updated.body.label, 'TESTED')

    const list = await admin('GET', '/api/admin/marquee_items')
    const ids = list.body.map((r) => r.id).reverse()
    assert.equal((await admin('POST', '/api/admin/marquee_items/reorder', { body: { ids } })).status, 204)
    assert.equal((await admin('DELETE', `/api/admin/marquee_items/${created.body.id}`)).status, 204)
    await admin('POST', '/api/admin/marquee_items/reorder', { body: { ids: ids.filter((id) => id !== created.body.id).reverse() } })

    await new Promise((r) => setTimeout(r, 100))
    const { rows } = await pool.query('SELECT entity, entity_id, action FROM content_audit_log ORDER BY id DESC LIMIT 5')
    assert.ok((await pool.query('SELECT count(*)::int AS n FROM content_audit_log')).rows[0].n >= before + 5)
    const reorder = rows.find((r) => r.action === 'reorder')
    assert.equal(reorder.entity_id, null, 'reorder is one row with NULL entity_id')
  })

  test('validation errors come back as 422', async () => {
    const res = await admin('POST', '/api/admin/social_links', { body: { platform: 'linkedin', url: 'mailto:a@b.c', label: 'x' } })
    assert.equal(res.status, 422)
  })

  test('a category in use cannot be deleted (US-19 AC2)', async () => {
    const cats = (await admin('GET', '/api/admin/categories')).body
    const projects = (await admin('GET', '/api/admin/projects')).body
    const used = cats.find((c) => projects.some((p) => p.category_ids.includes(c.id)))
    const res = await admin('DELETE', `/api/admin/categories/${used.id}`)
    assert.equal(res.status, 409)
  })

  test('a project can be published without a link', async () => {
    const res = await admin('POST', '/api/admin/projects', { body: { title: 'No link', slug: 'no-link-test', is_published: true } })
    assert.equal(res.status, 201)
    await admin('DELETE', `/api/admin/projects/${res.body.id}`)
  })

  test('at most 3 published services', async () => {
    const res = await admin('POST', '/api/admin/services', { body: { number_label: '04', title: 'Extra', body: 'x', is_published: true } })
    assert.equal(res.status, 422)
  })

  test('section content is validated', async () => {
    const res = await admin('PUT', '/api/admin/sections/about', { body: { content: { title: '' } } })
    assert.equal(res.status, 422)
  })
})

describe('media (FR-32)', () => {
  test('image upload is resized to WebP <= 1600px, and media in use cannot be deleted', async () => {
    const png = await sharp({ create: { width: 2400, height: 1200, channels: 3, background: '#7a2230' } }).png().toBuffer()
    const form = new FormData()
    form.append('alt_text', 'Test image')
    form.append('file', new Blob([png], { type: 'image/png' }), 'big.png')
    const up = await admin('POST', '/api/admin/media', { raw: form })
    assert.equal(up.status, 201)
    assert.equal(up.body.mimeType, 'image/webp')
    assert.equal(up.body.width, 1600)
    assert.equal(up.body.height, 800)
    const file = await fetch(base + up.body.url)
    assert.equal(file.status, 200)

    const cert = await admin('POST', '/api/admin/certificates', { body: { title: 'T', issuer: 'I', image_id: up.body.id } })
    assert.equal((await admin('DELETE', `/api/admin/media/${up.body.id}`)).status, 409, 'RESTRICT keeps used media')
    await admin('DELETE', `/api/admin/certificates/${cert.body.id}`)
    assert.equal((await admin('DELETE', `/api/admin/media/${up.body.id}`)).status, 204)
    assert.equal((await fetch(base + up.body.url)).status, 404, 'object removed after row')
  })

  test('images need alt text and wrong types are refused', async () => {
    const png = await sharp({ create: { width: 10, height: 10, channels: 3, background: '#fff' } }).png().toBuffer()
    const noAlt = new FormData()
    noAlt.append('file', new Blob([png], { type: 'image/png' }), 'a.png')
    assert.equal((await admin('POST', '/api/admin/media', { raw: noAlt })).status, 422)

    const gif = new FormData()
    gif.append('file', new Blob([Buffer.from('GIF89a')], { type: 'image/gif' }), 'a.gif')
    assert.equal((await admin('POST', '/api/admin/media', { raw: gif })).status, 415)
  })

  test('uploads over the limit are cut off', async () => {
    const big = new FormData()
    big.append('file', new Blob([Buffer.alloc(6 * 1024 * 1024)], { type: 'application/pdf' }), 'big.pdf')
    assert.equal((await admin('POST', '/api/admin/media', { raw: big })).status, 413)
  })
})

describe('logout', () => {
  test('logout destroys the session', async () => {
    assert.equal((await admin('POST', '/api/auth/logout')).status, 204)
    assert.equal((await api('GET', '/api/admin/settings')).status, 401)
  })
})
