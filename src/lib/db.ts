import mysql, { ExecuteValues } from 'mysql2/promise';

let connectionPool: mysql.Pool | null = null;

export function getPool(): mysql.Pool {
  if (!connectionPool) {
    connectionPool = mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'finance_db',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });
  }
  return connectionPool;
}

export async function query<T>(sql: string, params?: ExecuteValues): Promise<T[]> {
  const pool = getPool();
  const [results] = await pool.execute(sql, params);
  return results as T[];
}

export async function querySingle<T>(sql: string, params?: ExecuteValues): Promise<T | null> {
  const results = await query<T>(sql, params);
  return results.length > 0 ? results[0] : null;
}
