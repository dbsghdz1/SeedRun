import { describe, it, expect } from 'vitest';
import type { KrwMarketData, Ticker } from '@/entities/market';
import { sortByTradeVolume } from './sortByTradeVolume';

const BITCOIN: KrwMarketData = {
  market: 'KRW-BTC',
  korean_name: '비트코인',
  english_name: 'Bitcoin',
};
const ETHEREUM: KrwMarketData = {
  market: 'KRW-ETH',
  korean_name: '이더리움',
  english_name: 'Ethereum',
};
const RIPPLE: KrwMarketData = {
  market: 'KRW-XRP',
  korean_name: '리플',
  english_name: 'Ripple',
};

function tickerOf(market: string, volume: number): Ticker {
  return {
    market,
    trade_price: 1,
    change: 'EVEN',
    signed_change_rate: 0,
    signed_change_price: 0,
    high_price: 1,
    low_price: 1,
    acc_trade_price_24h: volume,
  };
}

describe('sortByTradeVolume', () => {
  it('24시간 거래대금이 큰 코인이 앞에 온다', () => {
    const tickers = {
      'KRW-BTC': tickerOf('KRW-BTC', 100),
      'KRW-ETH': tickerOf('KRW-ETH', 300),
      'KRW-XRP': tickerOf('KRW-XRP', 200),
    };
    expect(sortByTradeVolume([BITCOIN, ETHEREUM, RIPPLE], tickers)).toEqual([
      ETHEREUM,
      RIPPLE,
      BITCOIN,
    ]);
  });

  it('시세가 없는 코인은 거래대금 0으로 보고 맨 뒤로 보낸다', () => {
    const tickers = { 'KRW-XRP': tickerOf('KRW-XRP', 200) };
    expect(sortByTradeVolume([BITCOIN, RIPPLE], tickers)).toEqual([
      RIPPLE,
      BITCOIN,
    ]);
  });

  it('거래대금이 같으면 원래 순서를 지킨다', () => {
    const tickers = {
      'KRW-BTC': tickerOf('KRW-BTC', 100),
      'KRW-ETH': tickerOf('KRW-ETH', 100),
    };
    expect(sortByTradeVolume([ETHEREUM, BITCOIN], tickers)).toEqual([
      ETHEREUM,
      BITCOIN,
    ]);
  });
});
