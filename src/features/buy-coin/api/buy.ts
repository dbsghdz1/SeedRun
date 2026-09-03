'use server';
import { auth } from '@clerk/nextjs/server';
import { getTickers } from '@/shared/api';
import { toScaleBigInt } from '@/shared/lib';
import { calculateFee, calculateOrderAmount } from '@/entities/order';
import { getOrCreateAccount } from '@/entities/account';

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

  return { ok: true, message: '거래가 성공했습니다.' };
}
