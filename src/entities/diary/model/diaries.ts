export type Diary = {
  id: string;
  symbol: string;
  name: string;
  direction: '매수' | '매도';
  entryPrice: number;
  currentPrice: number;
  quantity: number;
  pnl: number;
  pnlRate: number;
  marketCap: number;
  createdAt: string;
  reason: string;
};

export const diaries: Diary[] = [
  {
    id: 'btc-1',
    symbol: 'BTC',
    name: '비트코인',
    direction: '매수',
    entryPrice: 90000000,
    currentPrice: 92481000,
    quantity: 0.05,
    pnl: 124050,
    pnlRate: 2.76,
    marketCap: 1820000000000000,
    createdAt: '2026-07-16',
    reason: '상승 추세와 거래량 증가를 확인하고 매수',
  },
  {
    id: 'eth-1',
    symbol: 'ETH',
    name: '이더리움',
    direction: '매수',
    entryPrice: 5000000,
    currentPrice: 4893000,
    quantity: 0.8,
    pnl: -85600,
    pnlRate: -2.14,
    marketCap: 588000000000000,
    createdAt: '2026-07-15',
    reason: '주요 지지선에서 반등할 것으로 판단해 매수',
  },
  {
    id: 'sol-1',
    symbol: 'SOL',
    name: '솔라나',
    direction: '매수',
    entryPrice: 210000,
    currentPrice: 214800,
    quantity: 10,
    pnl: 48000,
    pnlRate: 2.29,
    marketCap: 102000000000000,
    createdAt: '2026-07-14',
    reason: '단기 조정 이후 회복 흐름을 확인하고 매수',
  },
];
