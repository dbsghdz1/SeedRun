import type { UpbitDayCandle, UpbitMarket, UpbitTicker } from './types';

const BASE_URL = 'https://api.upbit.com/v1';

export async function getTickers(markets: string[]): Promise<UpbitTicker[]> {
  const res = await fetch(`${BASE_URL}/ticker?markets=${markets.join(',')}`, {
    next: { revalidate: 5 },
  });

  if (!res.ok) throw new Error(`Upbit ticker ${res.status}`);

  return res.json();
}

export async function getDayCandles(
  market: string,
  count: number,
): Promise<UpbitDayCandle[]> {
  const res = await fetch(
    `${BASE_URL}/candles/days?market=${market}&count=${count}`,
    {
      next: { revalidate: 60 },
    },
  );

  if (!res.ok) throw new Error(`Upbit getDayCandles ${res.status}`);
  return res.json();
}

export async function getMarkets(): Promise<UpbitMarket[]> {
  const res = await fetch(`${BASE_URL}/market/all`, {
    next: { revalidate: 3600 },
  });

  if (!res.ok) throw new Error(`Upbit getMarkets ${res.status}`);
  return res.json();
}
