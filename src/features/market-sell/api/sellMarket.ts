'use server';

import { auth } from '@clerk/nextjs/server';
import { getCurrentPrice, type Ticker, toScaledPrice } from '@/entities/market';
import { placeSellOrder, type SellFailReason } from './placeSellOrder';
import { refresh } from 'next/cache';
import { MESSAGES } from '../config/messages';

const SELL_FAIL_MESSAGES: Record<SellFailReason, string> = {
  notHeld: MESSAGES.error.notHeld,
  quantityTooSmall: MESSAGES.error.quantityTooSmall,
};

type SellMarketResult = { ok: true } | { ok: false; message: string };

export async function sellMarket(
  _prevState: unknown,
  formData: FormData,
): Promise<SellMarketResult> {
  const { userId } = await auth();

  if (!userId) {
    return { ok: false, message: MESSAGES.error.notSignedIn };
  }

  const market = formData.get('market');
  const rateText = formData.get('rate');
  const RATE_MESSAGE = MESSAGES.error.invalidRate;

  if (typeof rateText !== 'string' || !/^\d+$/.test(rateText)) {
    return { ok: false, message: RATE_MESSAGE };
  }

  const rate = BigInt(rateText);
  if (rate < 1n || rate > 100n) {
    return { ok: false, message: RATE_MESSAGE };
  }

  if (typeof market !== 'string') {
    return { ok: false, message: MESSAGES.error.marketMissing };
  }

  let currentPrice: Ticker | undefined;

  try {
    [currentPrice] = await getCurrentPrice(market);
  } catch {
    return { ok: false, message: MESSAGES.error.priceMissing };
  }

  if (!currentPrice) {
    return { ok: false, message: MESSAGES.error.priceMissing };
  }
  const price = toScaledPrice(currentPrice.trade_price);

  const order = await placeSellOrder({ userId, market, price, rate });

  if (!order.ok) {
    return { ok: false, message: SELL_FAIL_MESSAGES[order.reason] };
  }
  refresh();
  return { ok: true };
}
