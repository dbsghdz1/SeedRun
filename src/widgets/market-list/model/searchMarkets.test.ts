import { describe, it, expect } from 'vitest';
import { searchMarkets } from './searchMarkets';

const BITCOIN = {
  market: 'KRW-BTC',
  korean_name: '비트코인',
  english_name: 'Bitcoin',
};
const ARBITRUM = {
  market: 'KRW-ARB',
  korean_name: '아비트럼',
  english_name: 'Arbitrum',
};
const BITTORRENT = {
  market: 'KRW-BTT',
  korean_name: '비트토렌트',
  english_name: 'BitTorrent',
};
const TETHER = {
  market: 'KRW-USDT',
  korean_name: '테더',
  english_name: 'Tether',
};

describe('searchMarkets', () => {
  it('검색어가 비면 목록을 그대로 돌려준다', () => {
    const markets = [BITCOIN, ARBITRUM];
    expect(searchMarkets(markets, '')).toBe(markets);
  });

  it('걸리지 않는 코인은 뺀다', () => {
    expect(searchMarkets([BITCOIN, TETHER], '비트')).toEqual([BITCOIN]);
  });

  it('점수가 낮은 순서로 늘어놓는다 (아비트럼 3점이 비트코인 2점 뒤)', () => {
    expect(searchMarkets([ARBITRUM, BITCOIN], '비트')).toEqual([
      BITCOIN,
      ARBITRUM,
    ]);
  });

  it('같은 점수끼리는 원래 순서를 지킨다', () => {
    expect(searchMarkets([BITTORRENT, BITCOIN], '비트')).toEqual([
      BITTORRENT,
      BITCOIN,
    ]);
    expect(searchMarkets([BITCOIN, BITTORRENT], '비트')).toEqual([
      BITCOIN,
      BITTORRENT,
    ]);
  });

  it('원본 목록의 순서를 바꾸지 않는다', () => {
    const markets = [ARBITRUM, BITCOIN];
    searchMarkets(markets, '비트');
    expect(markets).toEqual([ARBITRUM, BITCOIN]);
  });
});
