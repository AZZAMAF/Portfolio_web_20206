// FR-28 + FR-21: one middleware for every admin write. A handler records
// what it changed with `res.locals.audit = { entity, entityId, action }`.
// When the response finishes with a 2xx, one row goes to
// content_audit_log and the public content cache is cleared.
import { pool } from '../db/pool.js'
import { invalidateContent } from '../lib/content.js'

export function auditWrites(req, res, next) {
  if (req.method === 'GET' || req.method === 'HEAD') return next()
  res.on('finish', () => {
    const audit = res.locals.audit
    if (res.statusCode >= 300 || !audit) return
    invalidateContent()
    pool
      .query('INSERT INTO content_audit_log (admin_id, entity, entity_id, action) VALUES ($1, $2, $3, $4)', [
        req.session.adminId,
        audit.entity,
        audit.action === 'reorder' ? null : audit.entityId,
        audit.action,
      ])
      .catch((error) => console.error('audit log write failed', error))
  })
  next()
}
