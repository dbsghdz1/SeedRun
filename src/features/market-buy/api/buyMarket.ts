'use server';

import { toScaledPrice, getCurrentPrice, type Ticker } from '@/entities/market';
import { auth } from '@clerk/nextjs/server';
import { calculateFee } from '@/entities/order';
import { calculateCost, calculateQuantity } from '../model/calculateBuy';
import { placeBuyOrder } from './placeBuyOrder';
import { refresh } from 'next/cache';
import { MESSAGES } from '../config/messages';

const MIN_ORDER_AMOUNT = 5_000n;

export async function buyMarket(_prevState: unknown, formData: FormData) {
  const { userId } = await auth();
  const amountText = formData.get('amount');
  const marketText = formData.get('market');

  if (!userId) {
    return { ok: false, message: MESSAGES.error.notSignedIn };
  }
  if (typeof amountText !== 'string')
    throw new Error(MESSAGES.error.amountNotString);

  if (!/^\d+$/.test(amountText)) {
    return { ok: false, message: MESSAGES.error.amountNotNumeric };
  }

  const userOrderAmount = BigInt(amountText);
  if (userOrderAmount < MIN_ORDER_AMOUNT) {
    return { ok: false, message: MESSAGES.error.amountBelowMinimum };
  }

  if (typeof marketText !== 'string')
    throw new Error(MESSAGES.error.marketNotString);
  let currentPrice: Ticker[] | undefined;

  try {
    currentPrice = await getCurrentPrice(marketText);
    if (currentPrice.length === 0) {
      return { ok: false, message: MESSAGES.error.marketMissing };
    }
  } catch {
    return { ok: false, message: MESSAGES.error.marketMissing };
  }
  const tradePrice = toScaledPrice(currentPrice[0].trade_price);

  const cost = calculateCost(userOrderAmount);
  const fee = calculateFee(userOrderAmount);
  const quantity = calculateQuantity(userOrderAmount, tradePrice);

  const isPlaced = await placeBuyOrder({
    userId,
    market: currentPrice[0].market,
    price: tradePrice,
    amount: userOrderAmount,
    fee,
    cost,
    quantity,
  });

  if (!isPlaced) {
    return { ok: false, message: MESSAGES.error.insufficientCash };
  }

  refresh();
  return { ok: true };
}
