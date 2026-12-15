import pg from 'pg';

const { Pool } = pg;
const pools = new Map();

function getPool(dbName) {
  const targetDb = dbName || process.env.DB_NAME || 'degreefyd_marketing_hub';
  if (!pools.has(targetDb)) {
    const useSsl = String(process.env.DB_SSL || '').toLowerCase() === 'true';
    pools.set(
      targetDb,
      new Pool({
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT || 5432),
        database: targetDb,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        ssl: useSsl ? { rejectUnauthorized: false } : false,
        max: 3,
        idleTimeoutMillis: 15000,
        connectionTimeoutMillis: 8000,
      })
    );
  }
  return pools.get(targetDb);
}

/**
 * Executes a strictly read-only SQL query inside a READ ONLY PostgreSQL transaction.
 */
export async function readOnlyQuery(sql, params = [], dbName = null) {
  const client = await getPool(dbName).connect();
  try {
    await client.query('BEGIN READ ONLY');
    const result = await client.query(sql, params);
    await client.query('COMMIT');
    return result.rows;
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

export function getCurrentISTMonth() {
  const now = new Date();
  const ist = new Date(now.getTime() + 330 * 60 * 1000);
  const year = ist.getUTCFullYear();
  const month = String(ist.getUTCMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}
