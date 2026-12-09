'use server';

import { auth } from '@clerk/nextjs/server';
import { getCurrentPrice, toScaledPrice } from '@/entities/market';
import { placeSellOrder, type SellFailReason } from './placeSellOrder';
import { refresh } from 'next/cache';

const SELL_FAIL_MESSAGES: Record<SellFailReason, string> = {
  notHeld: '보유하지 않은 코인입니다',
  quantityTooSmall: '매도 수량이 너무 적습니다',
};

type SellMarketResult = { ok: true } | { ok: false; message: string };

export async function sellMarket(
  _prevState: unknown,
  formData: FormData,
): Promise<SellMarketResult> {
  const { userId } = await auth();

  if (!userId) {
    return { ok: false, message: '로그인을 하지 않았습니다' };
  }

  const market = formData.get('market');
  const rateText = formData.get('rate');
  const RATE_MESSAGE = '매도 비율은 1부터 100까지의 정수로 입력해 주세요';

  if (typeof rateText !== 'string' || !/^\d+$/.test(rateText)) {
    return { ok: false, message: RATE_MESSAGE };
  }

  const rate = BigInt(rateText);
  if (rate < 1n || rate > 100n) {
    return { ok: false, message: RATE_MESSAGE };
  }

  if (typeof market !== 'string') {
    return { ok: false, message: 'Market이 없습니다.' };
  }

  const [currentPrice] = await getCurrentPrice(market);

  if (!currentPrice) {
    return { ok: false, message: '가격값이 없습니다' };
  }
  const price = toScaledPrice(currentPrice.trade_price);

  const order = await placeSellOrder({ userId, market, price, rate });

  if (!order.ok) {
    return { ok: false, message: SELL_FAIL_MESSAGES[order.reason] };
  }
  refresh();
  return { ok: true };
}
