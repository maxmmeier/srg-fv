import mysql, { Pool, PoolConnection, PoolOptions } from 'mysql2/promise';

let pool: Pool | undefined;

// One pool for the whole process, created on first use because the
// environment variables are not loaded yet when this module is imported
export function getConnection(): Pool {
  if (!pool) {
    const access: PoolOptions = {
      host: process.env.DATABASE_HOST || 'localhost',
      user: process.env.DATABASE_USER,
      password: process.env.DATABASE_PASSWORD,
      database: process.env.DATABASE_SCHEMA,
      timezone: '+00:00',
    };

    pool = mysql.createPool(access);
  }

  return pool;
}

export async function withTransaction<T>(
  action: (transaction: PoolConnection) => Promise<T>,
): Promise<T> {
  const transaction = await getConnection().getConnection();

  try {
    await transaction.beginTransaction();
    const result = await action(transaction);
    await transaction.commit();

    return result;
  } catch (error) {
    await transaction.rollback();
    throw error;
  } finally {
    transaction.release();
  }
}
