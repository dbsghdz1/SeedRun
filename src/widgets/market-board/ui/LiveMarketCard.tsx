type Coin = {
  symbol: string;
  name: string;
  code: string;
  price: string;
  change: string;
  volume: string;
  badge: string;
};

const coins: Coin[] = [
  {
    symbol: 'BTC',
    name: '비트코인',
    code: 'BTC/KRW',
    price: '92,481,000원',
    change: '+2.43%',
    volume: '1.8조',
    badge: 'bg-warn',
  },
  {
    symbol: 'ETH',
    name: '이더리움',
    code: 'ETH/KRW',
    price: '4,893,000원',
    change: '+1.12%',
    volume: '7,240억',
    badge: 'bg-accent',
  },
  {
    symbol: 'SOL',
    name: '솔라나',
    code: 'SOL/KRW',
    price: '214,800원',
    change: '-0.82%',
    volume: '3,110억',
    badge: 'bg-purple',
  },
  {
    symbol: 'XRP',
    name: '리플',
    code: 'XRP/KRW',
    price: '822원',
    change: '+0.35%',
    volume: '2,980억',
    badge: 'bg-green',
  },
  {
    symbol: 'DOGE',
    name: '도지코인',
    code: 'DOGE/KRW',
    price: '221원',
    change: '-1.44%',
    volume: '1,940억',
    badge: 'bg-warn',
  },
];

const filters = [
  '전체',
  '국내',
  '해외',
  '거래대금',
  '거래량',
  '급상승',
  '급하락',
  '투자위험 숨기기',
];

export default function LiveMarketCard() {
  return (
    <section className="glass p-5">
      <header className="font-bold text-[20px]">실시간 차트</header>
      <div className="mt-4 flex items-center gap-2">
        <span className="text-[13px] text-text-tertiary">필터</span>
        {filters.map((filter) => (
          <button
            key={filter}
            className={`h-[30px] rounded-full px-4 text-xs font-bold ${
              filter === '전체'
                ? 'bg-text-primary text-[#090d13]'
                : 'border border-line-soft bg-surface-deep text-text-secondary'
            }`}
          >
            {filter}
          </button>
        ))}
      </div>
      <div className="mt-3 divide-y divide-divider">
        {coins.map((coin) => (
          <div
            key={coin.symbol}
            className="grid grid-cols-[1fr_140px_80px_102px] items-center py-3"
          >
            <div className="flex items-center gap-3">
              <Circle symbol={coin.symbol} badge={coin.badge} />
              <div>
                <span className="text-[15px] font-bold text-text-primary">
                  {coin.name}
                </span>
                <div className="text-text-tertiary text-[10px]">
                  {coin.code}
                </div>
              </div>
            </div>

            <p className="text-right text-sm font-bold">{coin.price}</p>
            <p
              className={`text-right text-sm font-bold ${coin.change.startsWith('-') ? 'text-fall' : 'text-rise'}`}
            >
              {coin.change}
            </p>
            <p className="text-right text-sm text-text-secondary">
              {coin.volume}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Circle({ symbol, badge }: { symbol: string; badge: string }) {
  return (
    <div
      className={`flex size-7 items-center justify-center rounded-full text-[10px] font-bold ${badge}`}
    >
      {symbol}
    </div>
  );
}
