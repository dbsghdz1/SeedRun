export type PriceChange = 'RISE' | 'FALL' | 'EVEN';

export type Ticker = {
  market: string;
  trade_price: number;
  change: PriceChange;
  signed_change_rate: number;
  signed_change_price: number;
  high_price: number;
  low_price: number;
  acc_trade_price_24h: number;
};

const URL = 'https://api.upbit.com/v1/ticker?markets=';
export async function getCurrentPrice(coinCode: string): Promise<Ticker[]> {
  const res = await fetch(URL + coinCode);

  if (!res.ok) throw new Error(`요청 실패: ${res.status}`);
  const data: Ticker[] = await res.json();

  return data;
}
