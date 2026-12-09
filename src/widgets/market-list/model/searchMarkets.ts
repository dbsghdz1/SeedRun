import type { KrwMarketData } from '@/entities/market';
import { matchScore } from './matchScore';

interface ScoredMarket {
  item: KrwMarketData;
  score: number;
}

export function searchMarkets(
  markets: KrwMarketData[],
  keyword: string,
): KrwMarketData[] {
  if (keyword === '') return markets;

  return markets
    .map((item) => ({ item, score: matchScore(item, keyword) }))
    .filter((coin): coin is ScoredMarket => coin.score !== null)
    .toSorted((a, b) => a.score - b.score)
    .map((coin) => coin.item);
}
