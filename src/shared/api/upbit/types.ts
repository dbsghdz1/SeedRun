export type UpbitTicker = {
  market: string;
  trade_price: number;
  change: 'RISE' | 'EVEN' | 'FALL';
  signed_change_price: number;
  signed_change_rate: number;
  acc_trade_price_24h: number;
  timestamp: number;
};

export type UpbitMarket = {
  market: string;
  korean_name: string;
  english_name: string;
};

export type UpbitDayCandle = {
  candle_date_time_kst: string;
  trade_price: number;
};
