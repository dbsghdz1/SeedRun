type MarketData = {
  market: string;
  trade_price: number;
};

const URL = 'https://api.upbit.com/v1/ticker?markets=KRW-BTC';
export async function getCurrentPrice(): Promise<MarketData[]> {
  const res = await fetch(URL);

  if (!res.ok) throw new Error(`요청 실패: ${res.status}`);
  const data: MarketData[] = await res.json();

  return data;
}
