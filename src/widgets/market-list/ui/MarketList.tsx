'use client';

import type { KrwMarketData } from '@/entities/market';
import { useState } from 'react';
import Link from 'next/link';

type MarketListProps = {
  markets: KrwMarketData[];
};

export default function MarketList({ markets }: MarketListProps) {
  const [query, setQuery] = useState('');
  return (
    <div>
      <input value={query} onChange={(e) => setQuery(e.target.value)} />
      <div>
        {markets
          .filter(
            (item) =>
              item.korean_name.includes(query) ||
              item.english_name.toLowerCase().includes(query.toLowerCase()),
          )
          .map((item) => (
            <Link key={item.market} href={`?market=${item.market}`}>
              <div>
                <div className="text-sm text-text-primary font-bold">
                  {item.korean_name}
                </div>
                <div className="text-xs text-text-tertiary">
                  {item.market.replace('KRW-', '')}
                </div>
              </div>
            </Link>
          ))}
      </div>
    </div>
  );
}
