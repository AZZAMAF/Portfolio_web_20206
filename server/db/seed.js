// FR-26: imports seed/content.js into an empty database and creates the
// first admin from ADMIN_EMAIL / ADMIN_PASSWORD. Safe to run again: each
// table is only filled while it is empty, and an existing admin is kept.
//   npm run db:seed
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import bcrypt from 'bcryptjs'
import { pool, withTransaction } from './pool.js'
import { storeMedia } from '../lib/media.js'
import { sectionSchemas } from '../lib/schemas.js'
import * as content from './seed/content.js'

const assetsDir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'seed', 'assets')
const isFilled = (value) => Boolean(value) && !String(value).startsWith('TODO')
const slugify = (value) =>
  value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

const MIME = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.pdf': 'application/pdf' }

async function uploadAsset(db, fileName, altText) {
  const buffer = await fs.readFile(path.join(assetsDir, fileName))
  const mimetype = MIME[path.extname(fileName).toLowerCase()]
  const row = await storeMedia({ buffer, mimetype, size: buffer.length }, altText, db)
  return row.id
}

async function insertProject(db, p, sortOrder) {
  const mockupId = p.image ? await uploadAsset(db, p.image, p.alt || p.title) : null
  const { rows } = await db.query(
    `INSERT INTO projects (title, slug, summary, mockup_id, live_url, repo_url, is_published, sort_order)
     VALUES ($1, $2, $3, $4, $5, $6, true, $7) RETURNING id`,
    [p.title, slugify(p.title), p.text, mockupId, p.link || null, p.repo || null, sortOrder],
  )
  const { rows: category } = await db.query('SELECT id FROM categories WHERE name = $1', [p.category])
  if (category.length) {
    await db.query('INSERT INTO project_categories (project_id, category_id) VALUES ($1, $2)', [rows[0].id, category[0].id])
  }
}

const isEmpty = async (db, table) => (await db.query(`SELECT 1 FROM ${table} LIMIT 1`)).rowCount === 0

// "2022 - 2023" -> ['2022-01-01', '2023-01-01']. Only the years are shown
// on the site, so the day is a placeholder the admin can refine.
function parseYears(value) {
  const years = isFilled(value) ? String(value).match(/\d{4}/g) || [] : []
  return [years[0] ? `${years[0]}-01-01` : null, years[1] ? `${years[1]}-01-01` : null]
}

export async function seed({ log = console.log } = {}) {
  const { site, navItems, marqueeItems, about, services, certificates, experience, servicesSection } = content
  const { experienceSection, projects, portfolioSection, projectCategories, contactSection, footer, contact } = content

  await withTransaction(async (db) => {
    // ── admin ──
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase()
    const password = process.env.ADMIN_PASSWORD
    if (email && password) {
      if (password.length < 12) throw new Error('ADMIN_PASSWORD must be at least 12 characters')
      const hash = await bcrypt.hash(password, 12)
      const { rowCount } = await db.query(
        'INSERT INTO admin_users (email, password_hash) VALUES ($1, $2) ON CONFLICT (email) DO NOTHING',
        [email, hash],
      )
      log(rowCount ? `admin ${email} created` : `admin ${email} already exists, password unchanged`)
    } else {
      log('ADMIN_EMAIL / ADMIN_PASSWORD not set, no admin created')
    }

    // ── site settings + hero portrait + CV ──
    if (await isEmpty(db, 'site_settings')) {
      const heroId = await uploadAsset(db, site.heroPhoto, site.heroPhotoAlt)
      const cvId = await uploadAsset(db, site.cvFile, null)
      await db.query(
        `INSERT INTO site_settings (id, site_title, meta_description, logo_text, contact_email, contact_phone,
           copyright_text, hero_portrait_id, cv_media_id)
         VALUES (1, $1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          `${site.name} | Web Developer and Designer`,
          'Abdullah Azzam Firdaus, web developer and visual designer from Serang, Indonesia. React, Figma, and responsive UI/UX design.',
          site.logoText,
          contact.email,
          contact.phone,
          contact.copyright,
          heroId,
          cvId,
        ],
      )
      log('site_settings seeded')
    }

    // ── sections (text only) ──
    const sections = {
      navbar: { brand_first: site.shortName, brand_last: site.lastName, items: navItems },
      hero: {
        lead: "I'm",
        heading: site.shortName,
        tagline: site.heroTagline,
        badge_years: site.heroBadge.years,
        badge_label: site.heroBadge.label,
        cta_primary_label: 'Download CV',
        cta_secondary_label: "Let's Talk",
      },
      about: { title: about.title, text: about.text },
      services_intro: { see_more_label: servicesSection.seeMoreLabel },
      certificates_intro: { label: 'Credentials', title: 'My Certificates', scroll_label: 'Scroll', close_label: 'Close' },
      experience_intro: {
        label: experienceSection.label,
        title: experienceSection.title,
        prev_label: experienceSection.prevLabel,
        next_label: experienceSection.nextLabel,
        present_label: 'Present',
        pause_label: 'Pause slideshow',
        play_label: 'Play slideshow',
      },
      portfolio_intro: {
        title_lead: portfolioSection.titleLead,
        title_accent: portfolioSection.titleAccent,
        all_label: projectCategories[0],
        empty_text: portfolioSection.emptyText,
        see_more_label: portfolioSection.seeMoreLabel,
      },
      contact_cta: {
        title_lead: contactSection.titleLead,
        title_accent: contactSection.titleAccent,
        input_label: contactSection.inputLabel,
        input_placeholder: contactSection.inputPlaceholder,
        submit_label: contactSection.submitLabel,
        sending_label: contactSection.sendingLabel,
        success_text: contactSection.successText,
        error_invalid: contactSection.errorInvalid,
        error_failed: contactSection.errorFailed,
        highlights: contactSection.highlights,
      },
      footer: {
        title: footer.title,
        hire_label: footer.hireLabel,
        brand_name: site.name,
        bio: contact.footerBio,
        nav_title: footer.navTitle,
        contact_title: footer.contactTitle,
        social_label: footer.socialLabel,
      },
    }
    for (const [key, value] of Object.entries(sections)) {
      const parsed = sectionSchemas[key].parse(value)
      await db.query(
        'INSERT INTO sections (key, content, is_published) VALUES ($1, $2, $3) ON CONFLICT (key) DO NOTHING',
        [key, parsed, true],
      )
    }
    log('sections seeded')

    // ── marquee ──
    if (await isEmpty(db, 'marquee_items')) {
      for (const [i, label] of marqueeItems.entries()) {
        await db.query('INSERT INTO marquee_items (label, is_published, sort_order) VALUES ($1, true, $2)', [label, i + 1])
      }
      log(`${marqueeItems.length} marquee items seeded`)
    }

    // ── experiences (published; the year is left out until a date is set) ──
    const experienceIds = new Map()
    if (await isEmpty(db, 'experiences')) {
      let order = 0
      for (const item of experience) {
        if (!isFilled(item.title) || !isFilled(item.text)) continue
        const [start, end] = parseYears(item.date)
        const [h1, h2] = item.highlights || []
        const photoId = item.image ? await uploadAsset(db, item.image, `${item.title}, ${isFilled(item.place) ? item.place : ''}`.replace(/, $/, '')) : null
        const { rows } = await db.query(
          `INSERT INTO experiences (role, organization, start_date, end_date, description, photo_id, is_published, sort_order,
             highlight_1_label, highlight_1_value, highlight_2_label, highlight_2_value)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING id`,
          [
            item.title, isFilled(item.place) ? item.place : '', start, end, item.text, photoId, true, ++order,
            h1?.label || '', h1?.value || '', h2?.label || '', h2?.value || '',
          ],
        )
        experienceIds.set(item.title, rows[0].id)
      }
      log(`${experienceIds.size} experiences seeded`)
    }

    // ── services ("Coaching" links to the teaching entry) ──
    if (await isEmpty(db, 'services')) {
      const teachingId = [...experienceIds.entries()].find(([title]) => title.startsWith('Teaching'))?.[1] || null
      for (const [i, item] of services.entries()) {
        await db.query(
          `INSERT INTO services (number_label, title, body, experience_id, is_published, sort_order)
           VALUES ($1, $2, $3, $4, true, $5)`,
          [item.number, item.title, item.text, item.title === 'Coaching' ? teachingId : null, i + 1],
        )
      }
      log(`${services.length} services seeded`)
    }

    // ── certificates: adds any seeded certificate whose title is missing,
    //    so an existing database picks up new ones on the next db:seed ──
    const realCertificates = certificates.filter((c) => isFilled(c.title))
    let addedCertificates = 0
    for (const [i, c] of realCertificates.entries()) {
      const { rows: found } = await db.query('SELECT id, image_id FROM certificates WHERE title = $1', [c.title])
      if (found.length) {
        // An older copy without a picture gets the seeded image and is published.
        if (!found[0].image_id && c.image) {
          const imageId = await uploadAsset(db, c.image, c.alt || c.title)
          await db.query('UPDATE certificates SET image_id = $1, is_published = $2 WHERE id = $3', [imageId, Boolean(c.published), found[0].id])
          addedCertificates++
        }
        continue
      }
      const imageId = c.image ? await uploadAsset(db, c.image, c.alt || c.title) : null
      await db.query(
        `INSERT INTO certificates (title, issuer, year, image_id, credential_url, is_published, sort_order)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [c.title, c.issuer, Number(c.year) || null, imageId, c.link || null, Boolean(c.published), i + 1],
      )
      addedCertificates++
    }
    // Only touch order and visibility when this run added certificates, so
    // re-running the seed (npm run dev does) never undoes edits from the admin.
    if (addedCertificates) {
      log(`${addedCertificates} certificates seeded`)
      for (const [i, c] of realCertificates.entries()) {
        await db.query('UPDATE certificates SET sort_order = $1 WHERE title = $2', [i + 1, c.title])
      }
      await db.query(
        "UPDATE sections SET is_published = true WHERE key = 'certificates_intro' AND EXISTS (SELECT 1 FROM certificates WHERE is_published)",
      )
    }

    // ── categories + projects ──
    const freshCategories = await isEmpty(db, 'categories')
    if (freshCategories) {
      const categoryIds = new Map()
      for (const [i, name] of projectCategories.slice(1).entries()) {
        const { rows } = await db.query('INSERT INTO categories (name, slug, sort_order) VALUES ($1, $2, $3) RETURNING id', [
          name,
          slugify(name),
          i + 1,
        ])
        categoryIds.set(name, rows[0].id)
      }
      log(`${categoryIds.size} categories seeded`)
    }
    if (freshCategories && (await isEmpty(db, 'projects'))) {
      for (const [i, p] of projects.entries()) await insertProject(db, p, i + 1)
      log(`${projects.length} projects seeded`)
    } else {
      // An existing database picks up projects marked addIfMissing. They go
      // in front (sort_order 0) so the order set in the admin is kept.
      let added = 0
      for (const p of projects.filter((item) => item.addIfMissing)) {
        const { rowCount: exists } = await db.query('SELECT 1 FROM projects WHERE slug = $1', [slugify(p.title)])
        if (exists) continue
        await insertProject(db, p, 0)
        added++
      }
      if (added) log(`${added} projects added`)
    }

    // ── social links (email and WhatsApp come from site_settings) ──
    if (await isEmpty(db, 'social_links')) {
      const socials = footer.socials.filter((s) => ['linkedin', 'github', 'instagram', 'behance', 'dribbble'].includes(s.icon))
      for (const [i, s] of socials.entries()) {
        await db.query('INSERT INTO social_links (platform, url, label, is_published, sort_order) VALUES ($1, $2, $3, true, $4)', [
          s.icon,
          s.href,
          s.name,
          i + 1,
        ])
      }
      log(`${socials.length} social links seeded`)
    }
  })
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  seed()
    .then(() => pool.end())
    .catch((error) => {
      console.error(error)
      process.exit(1)
    })
}
