'use client';

import Link from 'next/link';
import { useActionState, useState } from 'react';
import type { KrwMarketData } from '@/entities/market';
import { toScaledPrice } from '@/entities/market';
import { calculateFee } from '@/entities/order';
import { toDecimalString } from '@/shared/lib/decimal';
import { formatTickerWon, formatWon } from '@/shared/lib/format';
import { toWonAmount } from '@/shared/lib/toWonAmount';
import { Icon } from '@/shared/ui/icon';
import { InfoRow } from '@/shared/ui/info-row';
import { sellMarket } from '../api/sellMarket';
import { MESSAGES } from '../config/messages';
import {
  calculateNetProceeds,
  calculateSellQuantity,
} from '../model/calculateSell';

type SellFormProps = {
  market: KrwMarketData;
  price: number;
  heldQuantity: bigint | null; // 로그인하지 않았으면 null
};

const RATIOS = [
  { label: '10%', rate: 10n },
  { label: '25%', rate: 25n },
  { label: '50%', rate: 50n },
  { label: MESSAGES.maxRatio, rate: 100n },
];

const RATIO_BASE = 'h-9 rounded-control border text-sm';
const RATIO_SELECTED = 'border-fall bg-fall/15 font-semibold text-fall';
const RATIO_IDLE = 'border-line text-text-secondary hover:text-text-primary';

export default function SellForm({
  market,
  price,
  heldQuantity,
}: SellFormProps) {
  const [state, formAction, isPending] = useActionState(sellMarket, undefined);
  const [rate, setRate] = useState(100n);

  const symbol = market.market.replace('KRW-', '');
  const held = heldQuantity ?? 0n;
  const sellQuantity = calculateSellQuantity(held, rate);
  const proceeds = toWonAmount(sellQuantity, toScaledPrice(price));
  const fee = calculateFee(proceeds);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="market" value={market.market} />
      <input type="hidden" name="rate" value={String(rate)} />

      <div className="flex flex-col gap-2">
        <InfoRow label={MESSAGES.orderType} value={MESSAGES.marketOrder} />
        <InfoRow
          label={MESSAGES.heldQuantity}
          value={`${toDecimalString(held)} ${symbol}`}
        />
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-sm font-semibold">{MESSAGES.sellRatio}</span>
        <div className="grid grid-cols-4 gap-2">
          {RATIOS.map((ratio) => (
            <button
              key={ratio.label}
              type="button"
              onClick={() => setRate(ratio.rate)}
              className={`${RATIO_BASE} ${ratio.rate === rate ? RATIO_SELECTED : RATIO_IDLE}`}
            >
              {ratio.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2 border-t border-line-soft pt-4">
        <InfoRow
          label={MESSAGES.expectedPrice}
          value={formatTickerWon(price)}
        />
        <InfoRow
          label={MESSAGES.sellQuantity}
          value={`${toDecimalString(sellQuantity)} ${symbol}`}
        />
        <InfoRow label={MESSAGES.fee} value={formatWon(fee)} />
        <InfoRow
          label={MESSAGES.proceeds}
          value={formatWon(calculateNetProceeds(proceeds, fee))}
          emphasize
        />
      </div>

      {heldQuantity === null ? (
        <Link
          href="/sign-in"
          className="flex h-12 items-center justify-center rounded-control bg-fall font-semibold text-text-primary"
        >
          {MESSAGES.signInToOrder}
        </Link>
      ) : (
        <button
          disabled={isPending || sellQuantity === 0n}
          className="h-12 rounded-control bg-fall font-semibold text-text-primary disabled:opacity-50"
        >
          {market.korean_name} {MESSAGES.sellAction}
        </button>
      )}

      {state && (
        <p className="text-center text-sm text-text-secondary">
          {state.ok ? MESSAGES.filled : state.message}
        </p>
      )}

      <p className="flex gap-1.5 text-xs text-text-tertiary">
        <Icon name="info" className="mt-px size-3.5 shrink-0" />
        {MESSAGES.marketOrderNotice}
      </p>
    </form>
  );
}
