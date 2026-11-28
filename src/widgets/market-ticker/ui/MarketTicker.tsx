'use client';

import { useEffect, useState } from 'react';
import type { Ticker } from '@/entities/market';
import { CHANGE_BADGE_CLASS, CHANGE_TEXT_CLASS } from '@/entities/market';
import {
  formatChangeRate,
  formatEok,
  formatTickerPrice,
} from '@/shared/lib/format';

type MarketTickerProps = {
  koreanName: string;
  initialTicker: Ticker;
};

export default function MarketTicker({
  koreanName,
  initialTicker,
}: MarketTickerProps) {
  const [ticker, setTicker] = useState<Ticker>(initialTicker);
  const market = initialTicker.market;

  useEffect(() => {
    const socket = new WebSocket('wss://api.upbit.com/websocket/v1');

    socket.onopen = () => {
      socket.send(
        JSON.stringify([
          { ticket: crypto.randomUUID() },
          { type: 'ticker', codes: [market] },
        ]),
      );
    };

    socket.onmessage = async (event) => {
      const data = JSON.parse(await event.data.text());
      setTicker({
        market: data.code,
        trade_price: data.trade_price,
        change: data.change,
        signed_change_rate: data.signed_change_rate,
        signed_change_price: data.signed_change_price,
        high_price: data.high_price,
        low_price: data.low_price,
        acc_trade_price_24h: data.acc_trade_price_24h,
      });
    };
    return () => socket.close();
  }, [market]);

  const symbol = market.replace('KRW-', '');
  const changePrice = ticker.signed_change_price;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <span className="flex size-8 items-center justify-center rounded-full border border-line text-xs font-semibold text-text-secondary">
          {symbol.slice(0, 1)}
        </span>
        <span className="text-lg font-bold">{koreanName}</span>
        <span className="text-sm text-text-tertiary">{symbol}/KRW</span>
      </div>

      <div className="flex items-baseline gap-2">
        <span
          className={`text-4xl font-bold tabular-nums ${CHANGE_TEXT_CLASS[ticker.change]}`}
        >
          {formatTickerPrice(ticker.trade_price)}
        </span>
        <span className="text-sm text-text-tertiary">KRW</span>
      </div>

      <div className="flex items-center gap-2 text-sm">
        <span
          className={`rounded-md px-2 py-0.5 font-semibold tabular-nums ${CHANGE_BADGE_CLASS[ticker.change]}`}
        >
          {formatChangeRate(ticker.signed_change_rate)}
        </span>
        <span className={`tabular-nums ${CHANGE_TEXT_CLASS[ticker.change]}`}>
          전일 대비 {changePrice > 0 ? '+' : ''}
          {formatTickerPrice(changePrice)}
        </span>
      </div>

      <dl className="flex gap-10 text-sm">
        <Stat
          label="고가"
          value={formatTickerPrice(ticker.high_price)}
          colorClass="text-rise"
        />
        <Stat
          label="저가"
          value={formatTickerPrice(ticker.low_price)}
          colorClass="text-fall"
        />
        <Stat
          label="거래대금 (24H)"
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
