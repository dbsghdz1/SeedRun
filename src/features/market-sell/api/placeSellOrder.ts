import 'server-only';
import { getDB, holdings } from '@/shared/db';
import { and, eq } from 'drizzle-orm';
import { calculateSellQuantity } from '../model/calculateSell';
import { fromDecimalString, toDecimalString } from '@/shared/lib/decimal';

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

    if (!holding) {
      return false;
    }

    const heldQuantity = fromDecimalString(holding.quantity);
    const sellQuantity = calculateSellQuantity(heldQuantity, rate);

    if (sellQuantity === 0n) {
      return false;
    }

    if (heldQuantity > sellQuantity) {
      await tx
        .update(holdings)
        .set({
          quantity: toDecimalString(heldQuantity - sellQuantity),
        })
        .where(and(eq(holdings.userId, userId), eq(holdings.market, market)));
    } else if (heldQuantity === sellQuantity) {
      await tx
        .delete(holdings)
        .where(and(eq(holdings.userId, userId), eq(holdings.market, market)));
    } else {
      return false;
    }
    return true;
  });
  return result;
}
