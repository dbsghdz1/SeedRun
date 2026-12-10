import type { Candle } from '@/entities/market';

export function isPriceUp(candles: Candle[], livePrice: number): boolean {
  return livePrice >= candles[0].trade_price;
}
