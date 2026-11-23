'use client';
import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import type { Candle } from '@/entities/market';

type PriceChartProps = { candles: Candle[] };

export default function PriceChart({ candles }: PriceChartProps) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={candles}>
        <XAxis dataKey="candle_date_time_kst" />
        <YAxis domain={['auto', 'auto']} />
        <Area dataKey="trade_price" />
      </AreaChart>
    </ResponsiveContainer>
  );
}
