'use client';

import Link from 'next/link';
import { useActionState, useState } from 'react';
import type { KrwMarketData } from '@/entities/market';
import { toScaledPrice } from '@/entities/market';
import { calculateFee } from '@/entities/order';
import { toDecimalString } from '@/shared/lib/decimal';
import {
  formatNumber,
  formatTickerWon,
  formatWon,
  WON_UNIT,
} from '@/shared/lib/format';
import { Icon } from '@/shared/ui/icon';
import { InfoRow } from '@/shared/ui/info-row';
import { buyMarket } from '../api/buyMarket';
import { MESSAGES } from '../config/messages';
import { calculateCost, calculateQuantity } from '../model/calculateBuy';

type BuyFormProps = {
  market: KrwMarketData;
  price: number;
  cash: bigint | null; // 로그인하지 않았으면 null
  heldQuantity: bigint;
};

const RATIOS = [
  { label: '10%', percent: 10n },
  { label: '25%', percent: 25n },
  { label: '50%', percent: 50n },
  { label: MESSAGES.maxRatio, percent: 100n },
];

// 수수료까지 내도 현금을 넘지 않는 가장 큰 주문 금액: 금액 × 1.0005 ≤ 현금
function amountForPercent(cash: bigint, percent: bigint) {
  return (cash * percent * 10_000n) / (100n * 10_005n);
}

export default function BuyForm({
  market,
  price,
  cash,
  heldQuantity,
}: BuyFormProps) {
  const [state, formAction, isPending] = useActionState(buyMarket, undefined);
  const [amountText, setAmountText] = useState('');

  const symbol = market.market.replace('KRW-', '');
  const amount = BigInt(amountText || '0');
  const quantity =
    amount > 0n ? calculateQuantity(amount, toScaledPrice(price)) : 0n;
  const fee = calculateFee(amount);
  const cost = calculateCost(amount);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="market" value={market.market} />
      <input type="hidden" name="amount" value={amountText} />

      <div className="flex flex-col gap-2">
        <InfoRow label={MESSAGES.orderType} value={MESSAGES.marketOrder} />
        <InfoRow
          label={MESSAGES.available}
          value={cash === null ? '-' : formatWon(cash)}
        />
        <InfoRow
          label={MESSAGES.heldQuantity}
          value={`${toDecimalString(heldQuantity)} ${symbol}`}
        />
      </div>

      <label className="flex flex-col gap-2">
        <span className="text-sm font-semibold">{MESSAGES.orderAmount}</span>
        <span className="flex h-12 items-center gap-2 rounded-control border border-line px-4 focus-within:border-accent">
          <input
            inputMode="numeric"
            value={amountText ? formatNumber(BigInt(amountText)) : ''}
            onChange={(e) => setAmountText(e.target.value.replace(/\D/g, ''))}
            placeholder="0"
            className="w-full bg-transparent text-right text-lg font-semibold tabular-nums outline-none"
          />
          <span className="text-sm text-text-tertiary">{WON_UNIT}</span>
        </span>
      </label>

      <div className="grid grid-cols-4 gap-2">
        {RATIOS.map((ratio) => (
          <button
            key={ratio.label}
            type="button"
            disabled={cash === null}
            onClick={() =>
              cash !== null &&
              setAmountText(String(amountForPercent(cash, ratio.percent)))
            }
            className="h-9 rounded-control border border-line text-sm text-text-secondary hover:text-text-primary disabled:opacity-40"
          >
            {ratio.label}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-2 border-t border-line-soft pt-4">
        <InfoRow
          label={MESSAGES.expectedPrice}
          value={formatTickerWon(price)}
        />
        <InfoRow
          label={MESSAGES.expectedQuantity}
          value={`${toDecimalString(quantity)} ${symbol}`}
        />
        <InfoRow label={MESSAGES.fee} value={formatWon(fee)} />
        <InfoRow label={MESSAGES.totalCost} value={formatWon(cost)} emphasize />
      </div>

      {cash === null ? (
        <Link
          href="/sign-in"
          className="flex h-12 items-center justify-center rounded-control bg-rise font-semibold text-text-primary"
        >
          {MESSAGES.signInToOrder}
        </Link>
      ) : (
        <button
          disabled={isPending || amount === 0n}
          className="h-12 rounded-control bg-rise font-semibold text-text-primary disabled:opacity-50"
        >
          {market.korean_name} {MESSAGES.buyAction}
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
