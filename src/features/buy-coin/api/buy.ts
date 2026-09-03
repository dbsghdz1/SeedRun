'use server';
import { auth } from '@clerk/nextjs/server';
import { getTickers } from '@/shared/api';
import { toScaleBigInt } from '@/shared/lib';
import { calculateFee, calculateOrderAmount } from '@/entities/order';

export async function buy(market: string, quantity: string) {
  const { userId } = await auth();

  const tickers = await getTickers([market]);
  const scaledQuantity = toScaleBigInt(quantity, 8);
  const amount = calculateOrderAmount(
    BigInt(tickers[0].trade_price),
    scaledQuantity,
  );
  const fee = calculateFee(amount);

  console.log(userId);
  console.log(market);
  console.log(quantity);
  console.log(amount);
  console.log(fee);
}
