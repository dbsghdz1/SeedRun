'use server';
import { auth } from '@clerk/nextjs/server';
import { getTickers } from '@/shared/api';

export async function buy(market: string, quantity: string) {
  const { userId } = await auth();

  const meta = await getTickers([market]);

  console.log(meta[0].trade_price);

  console.log(userId);
  console.log(market);
  console.log(quantity);
}
