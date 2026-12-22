import type { KrwMarketData, Ticker } from '@/entities/market';
import { describe, expect, it, vi } from 'vitest';
import { toHoldingRows } from './toHoldingRows';

vi.mock('server-only', () => ({}));

const PRICE_SCALE = 100_000_000n;

const btcHolding = {
  market: 'KRW-BTC',
  quantity: '0.50000000',
  avgBuyPrice: '100000000.00000000',
};

const ethHolding = {
  market: 'KRW-ETH',
  quantity: '2.00000000',
  avgBuyPrice: '5000000.00000000',
};

const btcTicker: Ticker = {
  market: 'KRW-BTC',
  trade_price: 120_000_000,
  change: 'RISE',
  signed_change_rate: 0,
  signed_change_price: 0,
  high_price: 120_000_000,
  low_price: 120_000_000,
  acc_trade_price_24h: 0,
};

const krwMarkets: KrwMarketData[] = [
  { market: 'KRW-BTC', korean_name: '비트코인', english_name: 'Bitcoin' },
  { market: 'KRW-ETH', korean_name: '이더리움', english_name: 'Ethereum' },
];

describe('toHoldingRows', () => {
  it('0.5개를 1억 원에 사서 1억 2천만 원이면 1천만 원 이익, 20%다', () => {
    expect(
      toHoldingRows({
        holdings: [btcHolding],
        prices: [btcTicker],
        krwMarkets,
      }),
    ).toEqual([
      {
        market: 'KRW-BTC',
        koreanName: '비트코인',
        quantity: 50_000_000n,
        avgBuyPrice: 100_000_000n * PRICE_SCALE,
        currentPrice: 120_000_000n * PRICE_SCALE,
        buyAmount: 50_000_000n,
        evaluationAmount: 60_000_000n,
        pnl: 10_000_000n,
        returnRate: 2_000n,
      },
    ]);
  });

  it('시세가 없는 코인은 뺀다', () => {
    const rows = toHoldingRows({
      holdings: [btcHolding, ethHolding],
      prices: [btcTicker],
      krwMarkets,
    });

    expect(rows.map((row) => row.market)).toEqual(['KRW-BTC']);
  });
});
