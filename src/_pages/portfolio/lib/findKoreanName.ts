import type { KrwMarketData } from '@/entities/market';

export function findKoreanName(krwMarkets: KrwMarketData[], market: string) {
  return (
    krwMarkets.find((item) => item.market === market)?.korean_name ?? market
  );
}
