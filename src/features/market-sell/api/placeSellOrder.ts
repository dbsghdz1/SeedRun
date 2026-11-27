import 'server-only';
import { accounts, getDB, holdings, orders } from '@/shared/db';
import { and, eq, sql } from 'drizzle-orm';
import {
  calculateRealizedPnl,
  calculateSellQuantity,
} from '../model/calculateSell';
import { fromDecimalString, toDecimalString } from '@/shared/lib/decimal';
import { calculateFee } from '@/entities/order';
import { toWonAmount } from '@/shared/lib/toWonAmount';

type PlaceSellOrderInput = {
  userId: string;
  market: string;
  price: bigint;
  rate: bigint;
};

export type SellFailReason = 'notHeld' | 'quantityTooSmall';

export type PlaceSellOrderResult =
  { ok: true } | { ok: false; reason: SellFailReason };

export async function placeSellOrder({
  userId,
  market,
  price,
  rate,
}: PlaceSellOrderInput): Promise<PlaceSellOrderResult> {
  const db = getDB();

  const result = await db.transaction(
    async (tx): Promise<PlaceSellOrderResult> => {
      const [holding] = await tx
        .select()
        .from(holdings)
        .where(and(eq(holdings.userId, userId), eq(holdings.market, market)))
        .for('update');

      if (!holding) {
        return { ok: false, reason: 'notHeld' };
      }

      const heldQuantity = fromDecimalString(holding.quantity);
      const sellQuantity = calculateSellQuantity(heldQuantity, rate);

      if (sellQuantity === 0n) {
        return { ok: false, reason: 'quantityTooSmall' };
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
        throw new Error('too many sell quantity');
      }

      const proceeds = toWonAmount(sellQuantity, price);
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
      return { ok: true };
    },
  );
  return result;
}
