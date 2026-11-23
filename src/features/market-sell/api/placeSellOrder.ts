import 'server-only';
import { getDB, holdings } from '@/shared/db';
import { and, eq } from 'drizzle-orm';

type PlaceSellOrderInput = {
  userId: string;
  market: string;
  price: bigint;
  rate: bigint;
};

export async function placeSellOrder({
  userId,
  market,
  price,
  rate,
}: PlaceSellOrderInput) {
  const db = getDB();

  const result = await db.transaction(async (tx) => {
    const [holding] = await tx
      .select()
      .from(holdings)
      .where(and(eq(holdings.userId, userId), eq(holdings.market, market)))
      .for('update');

    if (!holding) return false;
    return true;
  });
  return result;
}
