'use server';

import { toScaledPrice, getCurrentPrice } from '@/entities/market';
import { auth } from '@clerk/nextjs/server';
import { calculateFee } from '@/entities/order';
import { calculateCost, calculateQuantity } from '../model/calculateBuy';
import { placeBuyOrder } from './placeBuyOrder';
import { refresh } from 'next/cache';

const MIN_ORDER_AMOUNT = 5_000n;

export async function buyMarket(_prevState: unknown, formData: FormData) {
  const { userId } = await auth();
  const amountText = formData.get('amount');
  const marketText = formData.get('market');

  if (!userId) {
    return { ok: false, message: '로그인을 하지 않았습니다' };
  }
  if (typeof amountText !== 'string') throw new Error('금액 string 아님 에러');

  if (!/^\d+$/.test(amountText)) {
    return { ok: false, message: '금액은 숫자로만 입력해 주세요' };
  }

  const userOrderAmount = BigInt(amountText);
  if (userOrderAmount < MIN_ORDER_AMOUNT) {
    return { ok: false, message: '최소 주문 금액은 5,000원입니다' };
  }

  if (typeof marketText !== 'string')
    throw new Error('시장이 string이 아님 에러');
  const currentPrice = await getCurrentPrice(marketText);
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
    return { ok: false, message: '잔액이 부족합니다' };
  }

  refresh();
  return { ok: true };
}
