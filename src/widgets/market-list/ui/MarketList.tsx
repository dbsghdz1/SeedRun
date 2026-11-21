'use client';

import type { KrwMarketData } from '@/entities/market';

type MarketListProps = {
  markets: KrwMarketData[];
};

export default function MarketList({ markets }: MarketListProps) {
  return (
    <div>
      {markets.map((item) => (
        <div key={item.market}>{item.korean_name}</div>
      ))}
    </div>
  );
}
