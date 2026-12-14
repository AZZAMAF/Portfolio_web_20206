import pg from 'pg'
import { config } from '../config.js'

// Return DATE columns as 'YYYY-MM-DD' strings, not JS Dates shifted by the
// server's time zone.
pg.types.setTypeParser(1082, (value) => value)
// bigint ids fit comfortably in a JS number for a portfolio.
pg.types.setTypeParser(20, (value) => Number(value))
const parseBigintArray = pg.types.getTypeParser(1016)
pg.types.setTypeParser(1016, (value) => parseBigintArray(value).map(Number))

export const pool = new pg.Pool({
  connectionString: config.databaseUrl,
  ssl: config.databaseSsl ? { rejectUnauthorized: true } : false,
  max: 5,
})

export async function withTransaction(fn) {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const result = await fn(client)
    await client.query('COMMIT')
    return result
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}
