import { MESSAGES } from '../config/messages';
import type { Ticker } from '../model/ticker';

const URL = 'https://api.upbit.com/v1/ticker?markets=';
export async function getCurrentPrice(coinCode: string): Promise<Ticker[]> {
  const res = await fetch(URL + coinCode);

  if (!res.ok) throw new Error(`${MESSAGES.requestFailed}: ${res.status}`);
  const data: Ticker[] = await res.json();

  return data;
}
