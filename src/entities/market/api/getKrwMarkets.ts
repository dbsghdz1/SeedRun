import { MESSAGES } from '../config/messages';

export type KrwMarketData = {
  market: string;
  korean_name: string;
  english_name: string;
};

const URL = 'https://api.upbit.com/v1/market/all';
export async function getKrwMarkets(): Promise<KrwMarketData[]> {
  const res = await fetch(URL);

  if (!res.ok) throw new Error(`${MESSAGES.requestFailed}: ${res.statusText}`);
  const data: KrwMarketData[] = await res.json();
  const krwFilteredMarkets: KrwMarketData[] = data.filter((item) =>
    item.market.startsWith('KRW'),
  );

  return krwFilteredMarkets;
}
