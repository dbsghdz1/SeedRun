type MarketData = {
  market: string;
  trade_price: number;
};

const URL = 'https://api.upbit.com/v1/ticker?markets=';
export async function getCurrentPrice(coinCode: string): Promise<MarketData[]> {
  const res = await fetch(URL + coinCode);

  if (!res.ok) throw new Error(`요청 실패: ${res.status}`);
  const data: MarketData[] = await res.json();

  return data;
}
