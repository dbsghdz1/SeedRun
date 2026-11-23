export type Candle = {
  candle_date_time_kst: string;
  trade_price: number;
};
export async function getCandles(market: string) {
  const URL = `https://api.upbit.com/v1/candles/minutes/10?market=${market}&count=144`;
  const res = await fetch(URL);

  if (!res.ok) throw new Error(res.statusText);
  const data: Candle[] = await res.json();
  const sortedData = data.toReversed();
  return sortedData;
}
