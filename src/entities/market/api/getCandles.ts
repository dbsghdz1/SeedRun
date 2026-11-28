import { CANDLE_RANGES, type CandleRange } from '../model/candleRange';

export type Candle = {
  candle_date_time_kst: string;
  trade_price: number;
};

export async function getCandles(market: string, range: CandleRange = 'day') {
  const { path, count } = CANDLE_RANGES[range];
  const URL = `https://api.upbit.com/v1/candles/${path}?market=${market}&count=${count}`;
  const res = await fetch(URL);

  if (!res.ok) throw new Error(res.statusText);
  const data: Candle[] = await res.json();
  const sortedData = data.toReversed();
  return sortedData;
}
