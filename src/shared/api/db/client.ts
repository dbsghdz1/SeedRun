import 'server-only';
import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';

let _db: ReturnType<typeof createDB> | null = null;

function createDB() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error('DATABASE_URL is not set');
  }
  const sql = neon(databaseUrl);
  return drizzle(sql);
}

export function getDB() {
  if (!_db) _db = createDB();
  return _db;
}
