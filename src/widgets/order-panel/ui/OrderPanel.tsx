'use client';

import { useState } from 'react';
import type { KrwMarketData } from '@/entities/market';
import { BuyForm } from '@/features/market-buy';
import { SellForm } from '@/features/market-sell';
import { MESSAGES } from '../config/messages';

type OrderPanelProps = {
  market: KrwMarketData;
  price: number;
  cash: bigint | null; // 로그인하지 않았으면 null
  heldQuantity: bigint;
};

type Side = 'buy' | 'sell';

const TAB_BASE = 'h-10 rounded-control text-sm font-semibold';
const TAB_ACTIVE: Record<Side, string> = {
  buy: 'bg-rise/15 text-rise',
  sell: 'bg-fall/15 text-fall',
};
const TAB_IDLE = 'text-text-tertiary hover:text-text-primary';

export default function OrderPanel({
  market,
  price,
  cash,
  heldQuantity,
}: OrderPanelProps) {
  const [side, setSide] = useState<Side>('buy');
  const isSignedIn = cash !== null;

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-1 rounded-control bg-surface-deep p-1">
        <button
          type="button"
          onClick={() => setSide('buy')}
          className={`${TAB_BASE} ${side === 'buy' ? TAB_ACTIVE.buy : TAB_IDLE}`}
        >
          {MESSAGES.buy}
        </button>
        <button
          type="button"
          onClick={() => setSide('sell')}
          className={`${TAB_BASE} ${side === 'sell' ? TAB_ACTIVE.sell : TAB_IDLE}`}
        >
          {MESSAGES.sell}
        </button>
      </div>

      {side === 'buy' ? (
        <BuyForm
          market={market}
          price={price}
          cash={cash}
          heldQuantity={heldQuantity}
        />
      ) : (
        <SellForm
          market={market}
          price={price}
          heldQuantity={isSignedIn ? heldQuantity : null}
        />
      )}
    </div>
  );
}
