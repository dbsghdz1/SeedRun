import type { UpbitTicker } from '@/shared/api';
import type { Coin } from './types';

export function toCoin(ticker: UpbitTicker, koreanName: string): Coin {
  return {
    market: ticker.market,
    price: BigInt(ticker.trade_price),
    koreanName: koreanName,
    changeRate: ticker.signed_change_rate,
    changePrice: BigInt(ticker.signed_change_price),
    tradeValue24h: ticker.acc_trade_price_24h,
  };
}
