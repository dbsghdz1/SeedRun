import type { KrwMarketData } from '@/entities/market';

export function matchScore(item: KrwMarketData, query: string): number | null {
  const symbol = item.market.split('-')[1].toLowerCase();
  const korean = item.korean_name;
  const english = item.english_name.toLowerCase();
  const q = query.toLowerCase();

  const names = [symbol, korean, english];

  if (symbol === q) return 1;
  if (names.some((name) => name.startsWith(q))) return 2;
  if (names.some((name) => name.includes(q))) return 3;
  return null;
}
