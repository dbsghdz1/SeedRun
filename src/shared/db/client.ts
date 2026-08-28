import 'server-only';
import { Pool } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';

let _db: ReturnType<typeof createDB> | null = null;

// neon-http는 요청 하나당 쿼리 하나라 트랜잭션을 던져서 막는다.
// 매수는 현금 차감·보유 증가·주문 기록이 원자적이어야 하므로 WebSocket 드라이버를 쓴다.
function createDB() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error('DATABASE_URL is not set');
  }
  const pool = new Pool({ connectionString: databaseUrl });
  return drizzle(pool);
}

export function getDB() {
  if (!_db) _db = createDB();
  return _db;
}
