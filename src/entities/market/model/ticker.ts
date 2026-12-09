export type PriceChange = 'RISE' | 'FALL' | 'EVEN';

export interface Ticker {
  market: string;
  trade_price: number;
  change: PriceChange;
  signed_change_rate: number;
  signed_change_price: number;
  high_price: number;
  low_price: number;
  acc_trade_price_24h: number;
}
