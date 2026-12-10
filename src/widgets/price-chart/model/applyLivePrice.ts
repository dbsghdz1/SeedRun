import type { Candle } from '@/entities/market';

export function applyLivePrice(candles: Candle[], price: number): Candle[] {
  const lastCandle = candles[candles.length - 1];
  return candles.with(-1, { ...lastCandle, trade_price: price });
}
