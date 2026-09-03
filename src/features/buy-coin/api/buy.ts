'use server';
import { auth } from '@clerk/nextjs/server';

export async function buy(market: string, quantity: string) {
  const { userId } = await auth();
  console.log(userId);
  console.log(market);
  console.log(quantity);
}
