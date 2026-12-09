import type { KrwMarketData, Ticker } from '@/entities/market';

export function sortByTradeVolume(
  markets: KrwMarketData[],
  tickers: Record<string, Ticker>,
): KrwMarketData[] {
  return markets.toSorted(
    (a, b) =>
      (tickers[b.market]?.acc_trade_price_24h ?? 0) -
      (tickers[a.market]?.acc_trade_price_24h ?? 0),
  );
}
