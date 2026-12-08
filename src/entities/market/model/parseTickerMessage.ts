import { z } from 'zod';
import type { Ticker } from '../api/getCurrentPrice';

const UpbitTickerMessage = z.object({
  code: z.string(),
  trade_price: z.number(),
  change: z.enum(['RISE', 'FALL', 'EVEN']),
  signed_change_rate: z.number(),
  signed_change_price: z.number(),
  high_price: z.number(),
  low_price: z.number(),
  acc_trade_price_24h: z.number(),
});

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export function parseTickerMessage(text: string): Ticker | null {
  const result = UpbitTickerMessage.safeParse(parseJson(text));
  if (!result.success) return null;

  const { code, ...rest } = result.data;
  return { market: code, ...rest };
}
