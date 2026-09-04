'use server';
import { auth } from '@clerk/nextjs/server';
import { getTickers } from '@/shared/api';
import { toScaleBigInt, fromScaleBigInt } from '@/shared/lib';
import { calculateFee, calculateOrderAmount } from '@/entities/order';
import { getOrCreateAccount } from '@/entities/account';
import { calculateAvgBuyPrice } from '@/entities/holding';
import { getDB, accounts, holdings, orders } from '@/shared/db';
import { and, eq, sql } from 'drizzle-orm';

const SCALE = 8;

export async function buy(market: string, quantity: string) {
  const { userId } = await auth();

  const tickers = await getTickers([market]);
  const scaledQuantity = toScaleBigInt(quantity, 8);
  const amount = calculateOrderAmount(
    BigInt(tickers[0].trade_price),
    scaledQuantity,
  );
  const fee = calculateFee(amount);

  const account = await getOrCreateAccount();
  if (!account) {
    return { ok: false, message: '계좌 오류' };
  }

  if (account.cashKrw < amount + fee) {
    return { ok: false, message: '잔액이 부족합니다.' };
  }

  const price = BigInt(tickers[0].trade_price);
  const db = getDB();

  await db.transaction(async (tx) => {
    // ① 기존 보유. 처음 사는 코인이면 없다.
    const [held] = await tx
      .select()
      .from(holdings)
      .where(
        and(eq(holdings.userId, account.userId), eq(holdings.market, market)),
      )
      .limit(1);

    // ② 평균단가. 보유가 없으면 0으로 넣으면 결과가 체결가 그대로 나온다.
    // 평균단가는 원 단위 정수다. numeric 컬럼이라 "110000000.00000000"으로 오므로
    // 소수부를 버리고 정수부만 취한다.
    const heldQuantity = held ? toScaleBigInt(held.quantity, SCALE) : 0n;
    const heldAvgPrice = held ? BigInt(held.avgBuyPrice.split('.')[0]) : 0n;
    const newAvgPrice = calculateAvgBuyPrice(
      heldQuantity,
      heldAvgPrice,
      scaledQuantity,
      price,
    );

    // ③ 현금 차감. 읽어서 빼면 동시 요청이 서로를 덮으므로 DB에게 빼라고 시킨다.
    await tx
      .update(accounts)
      .set({ cashKrw: sql`${accounts.cashKrw} - ${amount + fee}` })
      .where(eq(accounts.userId, account.userId));

    // ④ 보유 갱신. (userId, market)이 복합 PK라 target에 둘 다 넣는다.
    await tx
      .insert(holdings)
      .values({
        userId: account.userId,
        market,
        quantity: fromScaleBigInt(scaledQuantity, SCALE),
        avgBuyPrice: newAvgPrice.toString(),
      })
      .onConflictDoUpdate({
        target: [holdings.userId, holdings.market],
        set: {
          quantity: fromScaleBigInt(heldQuantity + scaledQuantity, SCALE),
          avgBuyPrice: newAvgPrice.toString(),
        },
      });

    // ⑤ 주문 기록
    await tx.insert(orders).values({
      userId: account.userId,
      market,
      side: 'BUY',
      quantity: fromScaleBigInt(scaledQuantity, SCALE),
      price: price.toString(),
      amount,
      fee,
    });
  });

  return { ok: true, message: '거래가 성공했습니다.' };
}
