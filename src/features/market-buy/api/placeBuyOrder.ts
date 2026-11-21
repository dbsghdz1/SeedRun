import 'server-only';
import { accounts, getDB } from '@/shared/db';
import { and, eq, gte, sql } from 'drizzle-orm';

type PlaceBuyOrderInput = {
  userId: string;
  market: string;
  price: bigint;
  amount: bigint;
  fee: bigint;
  cost: bigint;
  quantity: bigint;
};
export async function placeBuyOrder({
  userId,
  market,
  price,
  amount,
  fee,
  cost,
  quantity,
}: PlaceBuyOrderInput) {
  const db = getDB();

  const result = await db.transaction(async (tx) => {
    const updatedAccounts = await tx
      .update(accounts)
      .set({ cashKrw: sql`${accounts.cashKrw} - ${cost}` })
      .where(and(eq(accounts.userId, userId), gte(accounts.cashKrw, cost)))
      .returning();

    if (updatedAccounts.length === 0) return false;

    return true;
  });
  return result;
}
