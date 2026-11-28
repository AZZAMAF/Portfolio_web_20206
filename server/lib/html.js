// FR-21: server-side injection of the content payload and meta tags into
// index.html, so the first render needs no fetch.

const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
export const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => HTML_ESCAPES[ch])

/**
 * JSON that is safe inside <script>. `<` becomes < so CMS text such as
 * "</script>" or "<!--" cannot close the tag; U+2028/U+2029 are escaped
 * because older JS engines treat them as line terminators.
 */
export function serializeForScript(data) {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029')
}

const absolute = (url, siteUrl) => (url && url.startsWith('/') ? `${siteUrl}${url}` : url)

export function renderIndex(template, content, siteUrl) {
  const { site } = content
  const og = site.ogImage || site.heroPortrait
  const meta = [
    `<title>${escapeHtml(site.title)}</title>`,
    `<meta name="description" content="${escapeHtml(site.metaDescription)}" />`,
    `<link rel="canonical" href="${escapeHtml(siteUrl)}/" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:title" content="${escapeHtml(site.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(site.metaDescription)}" />`,
    `<meta property="og:url" content="${escapeHtml(siteUrl)}/" />`,
    og ? `<meta property="og:image" content="${escapeHtml(absolute(og.url, siteUrl))}" />` : '',
    `<meta name="twitter:card" content="${og ? 'summary_large_image' : 'summary'}" />`,
    // Preload the LCP image (hero portrait) so it starts before the JS runs.
    site.heroPortrait
      ? `<link rel="preload" as="image" href="${escapeHtml(site.heroPortrait.url)}" fetchpriority="high" />`
      : '',
  ]
    .filter(Boolean)
    .join('\n    ')

  return template
    .replace(/<title>[\s\S]*?<\/title>\s*/, '')
    .replace(/<meta\s+name="description"[\s\S]*?\/>\s*/, '')
    .replace('<!--app-head-->', meta)
    .replace('<!--app-content-->', `<script>window.__CONTENT__=${serializeForScript(content)}</script>`)
}
