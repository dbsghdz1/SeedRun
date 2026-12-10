'use client';

import Link from 'next/link';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { Candle, CandleRange } from '@/entities/market';
import { CANDLE_RANGES, tickerStore } from '@/entities/market';
import { formatTickerPrice, formatTickerWon } from '@/shared/lib/format';
import { MESSAGES } from '../config/messages';
import { useSyncExternalStore } from 'react';

type PriceChartProps = {
  candles: Candle[];
  market: string;
  range: CandleRange;
};

const TAB_BASE = 'rounded-control px-3 py-1.5 text-sm';
const TAB_ACTIVE = 'bg-line-soft font-semibold text-text-primary';
const TAB_IDLE = 'text-text-tertiary hover:text-text-primary';
const AXIS_TICK = { fill: 'var(--color-text-tertiary)', fontSize: 11 };

// '2026-11-28T09:00:00' → 하루는 '09:00', 그보다 길면 '11.28'
function formatTime(range: CandleRange, kst: string) {
  return range === 'day'
    ? kst.slice(11, 16)
    : kst.slice(5, 10).replace('-', '.');
}

export default function PriceChart({
  candles,
  market,
  range,
}: PriceChartProps) {
  const livePrice =
    useSyncExternalStore(
      tickerStore.subscribe,
      () => tickerStore.getSnapshot()[market]?.trade_price,
      () => undefined,
    ) ?? candles[candles.length - 1].trade_price;

  const lastCandle = candles[candles.length - 1];
  const newLastCandle = { ...lastCandle, trade_price: livePrice };
  const liveCandles = candles.with(-1, newLastCandle);

  const isUp =
    liveCandles[candles.length - 1].trade_price >= liveCandles[0].trade_price;
  const color = isUp ? 'var(--color-rise)' : 'var(--color-fall)';
  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">{MESSAGES.title}</h2>
        <nav className="flex gap-1 rounded-control bg-surface-deep p-1">
          {Object.entries(CANDLE_RANGES).map(([key, config]) => (
            <Link
              key={key}
              href={`?market=${market}&range=${key}`}
              className={`${TAB_BASE} ${key === range ? TAB_ACTIVE : TAB_IDLE}`}
            >
              {config.label}
            </Link>
          ))}
        </nav>
      </div>

      <div className="min-h-0 flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={liveCandles}>
            <defs>
              <linearGradient id="price-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={0.3} />
                <stop offset="100%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="var(--color-line-soft)" />
            <XAxis
              dataKey="candle_date_time_kst"
              tickFormatter={(value: string) => formatTime(range, value)}
              tick={AXIS_TICK}
              axisLine={false}
              tickLine={false}
              minTickGap={40}
            />
            <YAxis
              orientation="right"
              domain={['auto', 'auto']}
              tickFormatter={(value: number) => formatTickerPrice(value)}
              tick={AXIS_TICK}
              axisLine={false}
              tickLine={false}
              width={90}
            />
            <Tooltip
              formatter={(value) => [
                formatTickerWon(Number(value)),
                MESSAGES.tooltipPrice,
              ]}
              labelFormatter={(label) => String(label).replace('T', ' ')}
              contentStyle={{
                background: 'var(--color-surface-deep)',
                border: '1px solid var(--color-line)',
                borderRadius: 'var(--radius-control)',
              }}
            />
            <Area
              dataKey="trade_price"
              stroke={color}
              strokeWidth={2}
              fill="url(#price-fill)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
