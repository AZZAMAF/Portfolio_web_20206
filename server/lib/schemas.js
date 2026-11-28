// zod schemas. Sections JSONB is "text only" (ERD v2): no file references
// here, files always go through a FK to `media`.
import { z } from 'zod'

const text = (max) => z.string().trim().min(1, 'Wajib diisi').max(max)
const optionalText = (max) => z.string().trim().max(max).default('')
const https = z.string().trim().regex(/^https:\/\//, 'Harus diawali https://')
const nullableHttps = z.preprocess((v) => (v === '' ? null : v), https.nullable()).default(null)
const id = z.coerce.number().int().positive()
const nullableId = z.preprocess((v) => (v === '' || v === undefined ? null : v), id.nullable()).default(null)
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Format tanggal YYYY-MM-DD')
const nullableDate = z.preprocess((v) => (v === '' || v === undefined ? null : v), isoDate.nullable()).default(null)
const slug = z.string().trim().max(140).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Huruf kecil, angka, dan tanda hubung saja')
const published = z.boolean().default(false)
// "x% y%" focal point for object-position; empty means centred
const focus = z.preprocess(
  (v) => (v === '' || v === null || v === undefined ? '50% 50%' : v),
  z.string().regex(/^(100|\d{1,2})% (100|\d{1,2})%$/, 'Format titik fokus: "x% y%"'),
)

export const NAV_ANCHORS = ['#home', '#about', '#service', '#certificates', '#experience', '#project', '#contact']

export const sectionSchemas = {
  navbar: z.object({
    brand_first: text(30),
    brand_last: text(30),
    items: z
      .array(z.object({ label: text(20), href: z.enum(NAV_ANCHORS) }))
      .min(1)
      .max(8),
  }),
  hero: z.object({
    lead: text(20),
    heading: text(30),
    tagline: text(200),
    badge_years: optionalText(20),
    badge_label: optionalText(30),
    cta_primary_label: text(30),
    cta_secondary_label: text(30),
  }),
  about: z.object({ title: text(40), text: text(600) }),
  services_intro: z.object({ see_more_label: text(30) }),
  certificates_intro: z.object({
    label: optionalText(40),
    title: text(60),
    scroll_label: optionalText(30),
    close_label: text(30),
  }),
  experience_intro: z.object({
    label: optionalText(40),
    title: text(60),
    prev_label: text(40),
    next_label: text(40),
    present_label: text(20),
    pause_label: text(40).default('Pause slideshow'),
    play_label: text(40).default('Play slideshow'),
  }),
  portfolio_intro: z.object({
    title_lead: text(60),
    title_accent: text(60),
    all_label: text(20),
    empty_text: text(160),
    see_more_label: text(30),
  }),
  contact_cta: z.object({
    title_lead: text(80),
    title_accent: optionalText(40),
    input_label: text(40),
    input_placeholder: text(60),
    submit_label: text(20),
    sending_label: text(20),
    success_text: text(120),
    error_invalid: text(120),
    error_failed: text(160),
    highlights: z
      .array(z.object({ icon: z.enum(['star', 'award', 'shield']), text: text(60) }))
      .max(3)
      .default([]),
  }),
  footer: z.object({
    title: text(40),
    hire_label: text(20),
    brand_name: text(60),
    bio: text(400),
    nav_title: text(30),
    contact_title: text(30),
    social_label: text(40),
  }),
}

export const SECTION_KEYS = Object.keys(sectionSchemas)

export const settingsSchema = z.object({
  site_title: text(70),
  meta_description: text(160),
  logo_text: text(60),
  contact_email: z.string().trim().toLowerCase().email().max(254),
  contact_phone: z.preprocess(
    (v) => (v === '' ? null : v),
    z.string().trim().regex(/^\+[1-9][0-9]{7,14}$/, 'Format E.164, contoh +6281234567890').nullable(),
  ),
  copyright_text: text(120),
  hero_portrait_id: nullableId,
  og_image_id: nullableId,
  cv_media_id: nullableId,
})

/**
 * List resources managed by the generic admin CRUD. `columns` are written
 * straight from the parsed schema, so the schema is the allow-list.
 */
export const resources = {
  experiences: {
    schema: z.object({
      role: text(120),
      organization: text(120),
      start_date: nullableDate,
      end_date: nullableDate,
      description: text(2000),
      photo_id: nullableId,
      photo_focus: focus,
      photo_zoom: z.preprocess((v) => (v === '' || v === null || v === undefined ? 1 : v), z.coerce.number().min(1).max(3)),
      highlight_1_label: optionalText(40),
      highlight_1_value: optionalText(80),
      highlight_2_label: optionalText(40),
      highlight_2_value: optionalText(80),
      is_published: published,
    }),
  },
  services: {
    schema: z.object({
      number_label: text(4),
      title: text(60),
      body: text(400),
      experience_id: nullableId,
      is_published: published,
    }),
    maxPublished: 3, // PRD: max 3 published cards, checked in the app
  },
  certificates: {
    schema: z.object({
      title: text(120),
      issuer: text(120),
      year: z.preprocess((v) => (v === '' || v === undefined ? null : v), z.coerce.number().int().min(2000).max(2100).nullable()).default(null),
      image_id: nullableId,
      credential_url: nullableHttps,
      is_published: published,
    }),
  },
  projects: {
    schema: z.object({
      title: text(120),
      slug,
      summary: z.preprocess((v) => (v === '' ? null : v), z.string().trim().max(1000).nullable()).default(null),
      mockup_id: nullableId,
      live_url: nullableHttps,
      repo_url: nullableHttps,
      figma_url: nullableHttps,
      is_published: published,
      category_ids: z.array(id).default([]),
    }),
    // Stored in project_categories, not in a projects column.
    virtual: ['category_ids'],
  },
  categories: {
    schema: z.object({ name: text(40), slug: slug.max(40) }),
  },
  marquee_items: {
    schema: z.object({ label: text(40), is_published: published }),
  },
  social_links: {
    schema: z.object({
      platform: z.enum(['linkedin', 'github', 'instagram', 'behance', 'dribbble', 'other']),
      url: https,
      label: text(40),
      is_published: published,
    }),
  },
}

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(1).max(200),
})

export const trackSchema = z.object({
  channel: z.enum(['email', 'whatsapp', 'linkedin', 'github', 'instagram', 'behance', 'dribbble', 'form_submit', 'other']),
})
