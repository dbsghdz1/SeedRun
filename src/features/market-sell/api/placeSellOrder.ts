import 'server-only';
import { accounts, getDB, holdings, orders } from '@/shared/db';
import { and, eq, sql } from 'drizzle-orm';
import {
  calculateProceeds,
  calculateRealizedPnl,
  calculateSellQuantity,
} from '../model/calculateSell';
import { fromDecimalString, toDecimalString } from '@/shared/lib/decimal';
import { calculateFee } from '@/entities/order';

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

    const proceeds = calculateProceeds(sellQuantity, price);
    const fee = calculateFee(proceeds);
    const netProceeds = proceeds - fee;

    if (netProceeds !== 0n) {
      await tx
        .update(accounts)
        .set({
          cashKrw: sql`${accounts.cashKrw} + ${netProceeds}`,
        })
        .where(eq(accounts.userId, userId));
    }

    await tx.insert(orders).values({
      userId,
      market,
      side: 'SELL',
      quantity: toDecimalString(sellQuantity),
      price: toDecimalString(price),
      amount: proceeds,
      fee,
      realizedPnl: calculateRealizedPnl(
        proceeds,
        fee,
        sellQuantity,
        fromDecimalString(holding.avgBuyPrice),
      ),
    });
    return true;
  });
  return result;
}
