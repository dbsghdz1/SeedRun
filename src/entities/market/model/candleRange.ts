export type CandleRange = 'day' | 'week' | 'month' | 'quarter';

type CandleRangeConfig = {
  label: string;
  path: string; // 업비트 캔들 API 경로
  count: number;
};

export const CANDLE_RANGES: Record<CandleRange, CandleRangeConfig> = {
  day: { label: '1일', path: 'minutes/10', count: 144 },
  week: { label: '1주', path: 'minutes/60', count: 168 },
  month: { label: '1달', path: 'days', count: 30 },
  quarter: { label: '3달', path: 'days', count: 90 },
};

export function toCandleRange(value: string | undefined): CandleRange {
  return value !== undefined && Object.hasOwn(CANDLE_RANGES, value)
    ? (value as CandleRange)
    : 'day';
}
