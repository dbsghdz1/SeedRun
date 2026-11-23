'use client';
import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import type { Candle } from '@/entities/market';

type PriceChartProps = { candles: Candle[] };

export default function PriceChart({ candles }: PriceChartProps) {
  const color =
    candles[candles.length - 1].trade_price >= candles[0].trade_price
      ? 'var(--color-rise)'
      : 'var(--color-fall)';
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={candles}>
        <XAxis dataKey="candle_date_time_kst" />
        <YAxis domain={['auto', 'auto']} />
        <Area
          dataKey="trade_price"
          stroke={color}
          fill={color}
          fillOpacity={0.5}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
