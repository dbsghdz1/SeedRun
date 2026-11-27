import 'server-only';
import { getDB, holdings } from '@/shared/db';
import { eq } from 'drizzle-orm';

export async function getHoldings(userId: string) {
  const db = getDB();
  const holding = await db
    .select()
    .from(holdings)
    .where(eq(holdings.userId, userId));

  return holding;
}
