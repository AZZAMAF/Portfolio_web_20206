// FR-31: password reset without email. Run on the server:
//   npm run admin:reset-password -- admin@example.com
// The new password is read from ADMIN_NEW_PASSWORD or prompted (hidden).
// Every existing session of that admin is logged out.
import readline from 'node:readline'
import bcrypt from 'bcryptjs'
import { pool } from '../db/pool.js'

function promptHidden(question) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true })
    rl._writeToOutput = (s) => rl.output.write(s.includes(question) ? s : '')
    rl.question(question, (answer) => {
      rl.close()
      process.stdout.write('\n')
      resolve(answer)
    })
  })
}

const email = (process.argv[2] || '').trim().toLowerCase()
if (!email) {
  console.error('Usage: npm run admin:reset-password -- <email>')
  process.exit(1)
}

const password = process.env.ADMIN_NEW_PASSWORD || (await promptHidden('New password: '))
if (password.length < 12) {
  console.error('Password must be at least 12 characters.')
  process.exit(1)
}

const hash = await bcrypt.hash(password, 12)
const { rows } = await pool.query('UPDATE admin_users SET password_hash = $2 WHERE email = $1 RETURNING id', [email, hash])
if (!rows[0]) {
  console.error(`No admin with email ${email}`)
  process.exit(1)
}
const { rowCount } = await pool.query("DELETE FROM sessions WHERE (sess->>'adminId')::bigint = $1", [rows[0].id])
console.log(`Password updated for ${email}. ${rowCount} session(s) logged out.`)
await pool.end()
