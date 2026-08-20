import { getMarkets, getTickers } from '@/shared/api';
import { toCoin } from '../model/fromUpbit';
import type { Coin } from '../model/types';

export async function getCoins(markets: string[]): Promise<Coin[]> {
  const [tickers, marketList] = await Promise.all([
    getTickers(markets),
    getMarkets(),
  ]);

  return tickers.map((ticker) => {
    const meta = marketList.find((m) => m.market === ticker.market);
    return toCoin(ticker, meta?.korean_name ?? ticker.market);
  });
}
