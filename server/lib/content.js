// Public content payload (GET /api/content and window.__CONTENT__).
// Cached in process memory and cleared after every successful admin write,
// so public requests never wait for Neon to wake up (FR-21). Correct only
// while there is a single Express instance (ERD v2, decision 11).
import { pool } from '../db/pool.js'
import { config } from '../config.js'
import { toPublicMedia } from './media.js'

let cache = null

export function invalidateContent() {
  cache = null
}

export async function getContent() {
  if (!cache) {
    // Store the promise so concurrent cold requests share one DB round.
    cache = buildContent().catch((error) => {
      cache = null
      throw error
    })
  }
  return cache
}

async function buildContent() {
  const q = (sql) => pool.query(sql).then((r) => r.rows)
  const [settingsRows, sections, media, marquee, services, certificates, experiences, projects, categories, links, socials] =
    await Promise.all([
      q('SELECT * FROM site_settings WHERE id = 1'),
      q('SELECT key, content FROM sections WHERE is_published'),
      q(`SELECT m.* FROM media m WHERE m.id IN (
           SELECT unnest(ARRAY[hero_portrait_id, og_image_id, cv_media_id]) FROM site_settings
           UNION SELECT image_id FROM certificates WHERE is_published
           UNION SELECT photo_id FROM experiences WHERE is_published
           UNION SELECT mockup_id FROM projects WHERE is_published)`),
      q('SELECT label FROM marquee_items WHERE is_published ORDER BY sort_order, id'),
      q('SELECT * FROM services WHERE is_published ORDER BY sort_order, id LIMIT 3'),
      q('SELECT * FROM certificates WHERE is_published ORDER BY sort_order, id'),
      q('SELECT * FROM experiences WHERE is_published ORDER BY sort_order, id'),
      q('SELECT * FROM projects WHERE is_published ORDER BY sort_order, id'),
      q('SELECT id, name, slug FROM categories ORDER BY sort_order, id'),
      q('SELECT pc.project_id, pc.category_id FROM project_categories pc JOIN projects p ON p.id = pc.project_id WHERE p.is_published'),
      q('SELECT platform, url, label FROM social_links WHERE is_published ORDER BY sort_order, id'),
    ])

  const mediaById = new Map(media.map((row) => [row.id, toPublicMedia(row)]))
  const m = (mediaId) => (mediaId ? mediaById.get(mediaId) || null : null)
  const s = settingsRows[0] || {}
  const publishedExperienceIds = new Set(experiences.map((e) => e.id))

  return {
    site: {
      title: s.site_title || '',
      metaDescription: s.meta_description || '',
      logoText: s.logo_text || '',
      email: s.contact_email || '',
      phone: s.contact_phone || null,
      whatsappUrl: s.contact_phone ? `https://wa.me/${s.contact_phone.replace(/\D/g, '')}` : null,
      copyright: s.copyright_text || '',
      heroPortrait: m(s.hero_portrait_id),
      ogImage: m(s.og_image_id),
      cvUrl: m(s.cv_media_id)?.url || null,
      formEndpoint: config.formspreeEndpoint,
    },
    sections: Object.fromEntries(sections.map((row) => [row.key, row.content])),
    marquee: marquee.map((row) => row.label),
    services: services.map((row) => ({
      id: row.id,
      number: row.number_label,
      title: row.title,
      body: row.body,
      experienceId: publishedExperienceIds.has(row.experience_id) ? row.experience_id : null,
    })),
    certificates: certificates.map((row) => ({
      id: row.id,
      title: row.title,
      issuer: row.issuer,
      year: row.year,
      image: m(row.image_id),
      credentialUrl: row.credential_url,
    })),
    experiences: experiences.map((row) => ({
      id: row.id,
      role: row.role,
      organization: row.organization,
      startDate: row.start_date,
      endDate: row.end_date,
      description: row.description,
      photo: m(row.photo_id),
      photoFocus: row.photo_focus || '50% 50%',
      photoZoom: Number(row.photo_zoom) || 1,
      // A highlight shows only when both its label and value are filled
      highlights: [
        [row.highlight_1_label, row.highlight_1_value],
        [row.highlight_2_label, row.highlight_2_value],
      ]
        .filter(([label, value]) => label && value)
        .map(([label, value]) => ({ label, value })),
    })),
    projects: projects.map((row) => ({
      id: row.id,
      title: row.title,
      slug: row.slug,
      summary: row.summary,
      mockup: m(row.mockup_id),
      liveUrl: row.live_url,
      repoUrl: row.repo_url,
      figmaUrl: row.figma_url,
      categoryIds: links.filter((l) => l.project_id === row.id).map((l) => l.category_id),
    })),
    categories,
    socials,
  }
}
