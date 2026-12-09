'use client';

import { useSyncExternalStore } from 'react';
import type { Ticker } from '@/entities/market';
import {
  CHANGE_BADGE_CLASS,
  CHANGE_TEXT_CLASS,
  tickerStore,
} from '@/entities/market';
import {
  CURRENCY_CODE,
  formatChangeRate,
  formatEok,
  formatTickerPrice,
} from '@/shared/lib/format';
import { MESSAGES } from '../config/messages';

type MarketTickerProps = {
  koreanName: string;
  initialTicker: Ticker;
};

export default function MarketTicker({
  koreanName,
  initialTicker,
}: MarketTickerProps) {
  const market = initialTicker.market;
  const symbol = market.replace('KRW-', '');
  const ticker = useSyncExternalStore(
    tickerStore.subscribe,
    () => tickerStore.getSnapshot()[market] ?? initialTicker,
    () => initialTicker,
  );
  const changePrice = ticker.signed_change_price;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <span className="flex size-8 items-center justify-center rounded-full border border-line text-xs font-semibold text-text-secondary">
          {symbol.slice(0, 1)}
        </span>
        <span className="text-lg font-bold">{koreanName}</span>
        <span className="text-sm text-text-tertiary">
          {symbol}/{CURRENCY_CODE}
        </span>
      </div>

      <div className="flex items-baseline gap-2">
        <span
          className={`text-4xl font-bold tabular-nums ${CHANGE_TEXT_CLASS[ticker.change]}`}
        >
          {formatTickerPrice(ticker.trade_price)}
        </span>
        <span className="text-sm text-text-tertiary">{CURRENCY_CODE}</span>
      </div>

      <div className="flex items-center gap-2 text-sm">
        <span
          className={`rounded-md px-2 py-0.5 font-semibold tabular-nums ${CHANGE_BADGE_CLASS[ticker.change]}`}
        >
          {formatChangeRate(ticker.signed_change_rate)}
        </span>
        <span className={`tabular-nums ${CHANGE_TEXT_CLASS[ticker.change]}`}>
          {MESSAGES.changeFromPrevious} {changePrice > 0 ? '+' : ''}
          {formatTickerPrice(changePrice)}
        </span>
      </div>

      <dl className="flex gap-10 text-sm">
        <Stat
          label={MESSAGES.high}
          value={formatTickerPrice(ticker.high_price)}
          colorClass="text-rise"
        />
        <Stat
          label={MESSAGES.low}
          value={formatTickerPrice(ticker.low_price)}
          colorClass="text-fall"
        />
        <Stat
          label={MESSAGES.tradeValue24h}
          value={formatEok(ticker.acc_trade_price_24h)}
          colorClass="text-text-primary"
        />
      </dl>
    </div>
  );
}

function Stat({
  label,
  value,
  colorClass,
}: {
  label: string;
  value: string;
  colorClass: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-xs text-text-tertiary">{label}</dt>
      <dd className={`font-semibold tabular-nums ${colorClass}`}>{value}</dd>
    </div>
  );
}
