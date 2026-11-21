import 'server-only';
import { accounts, getDB, holdings, orders } from '@/shared/db';
import { and, eq, gte, sql } from 'drizzle-orm';
import { fromDecimalString, toDecimalString } from '@/shared/lib/decimal';
import { calculateAvgPrice } from '../model/calculateBuy';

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

    const [holding] = await tx
      .select()
      .from(holdings)
      .where(and(eq(holdings.userId, userId), eq(holdings.market, market)));

    if (!holding) {
      await tx.insert(holdings).values({
        userId,
        market,
        quantity: toDecimalString(quantity),
        avgBuyPrice: toDecimalString(price),
      });
    } else {
      const heldQuantity = fromDecimalString(holding.quantity);
      const heldAvgPrice = fromDecimalString(holding.avgBuyPrice);
      const newQuantity = heldQuantity + quantity;
      const newAvgPrice = calculateAvgPrice(
        heldQuantity,
        heldAvgPrice,
        quantity,
        price,
      );

      await tx
        .update(holdings)
        .set({
          quantity: toDecimalString(newQuantity),
          avgBuyPrice: toDecimalString(newAvgPrice),
        })
        .where(and(eq(holdings.userId, userId), eq(holdings.market, market)));
    }

    await tx.insert(orders).values({
      userId,
      market,
      side: 'BUY',
      quantity: toDecimalString(quantity),
      price: toDecimalString(price),
      amount: amount,
      fee: fee,
    });
    return true;
  });
  return result;
}
