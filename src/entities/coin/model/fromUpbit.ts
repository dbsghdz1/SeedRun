import type { UpbitTicker } from '@/shared/api';
import type { Coin } from './types';

export function toCoin(ticker: UpbitTicker): Coin {
  return {
    market: ticker.market,
    price: ticker.trade_price,
    changeRate: ticker.signed_change_rate,
    changePrice: ticker.signed_change_price,
    tradeVolume24h: ticker.acc_trade_price_24h,
  };
}
