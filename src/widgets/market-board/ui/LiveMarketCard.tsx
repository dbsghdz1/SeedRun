import { getMarkets, getTickers } from '@/shared/api';
import { pairOf, toCoin } from '@/entities/coin';
import { formatKRW, formatPercent, formatTradeVolume } from '@/shared/lib';
import { MARKET_BOARD_MARKETS } from '../config/coins';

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

export default async function LiveMarketCard() {
  const tickers = await getTickers(MARKET_BOARD_MARKETS);
  const markets = await getMarkets();

  const coins = tickers.map((ticker) => {
    const meta = markets.find((m) => m.market === ticker.market);
    return toCoin(ticker, meta?.korean_name ?? ticker.market);
  });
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
                ? 'bg-text-primary text-bg'
                : 'border border-line-soft bg-surface-deep text-text-secondary'
            }`}
          >
            {filter}
          </button>
        ))}
      </div>
      <div className="mt-3 divide-y divide-divider">
        {MARKET_BOARD_MARKETS.map((market) => {
          const coin = coins.find((c) => c.market === market);
          if (!coin) return null;

          return (
            <div
              key={market}
              className="grid grid-cols-[1fr_140px_80px_120px] items-center py-3"
            >
              <div>
                <p className="text-[15px] font-bold text-text-primary">
                  {coin.koreanName}
                </p>
                <p className="text-[10px] text-text-tertiary">
                  {pairOf(coin.market)}
                </p>
              </div>

              <p className="text-right text-sm font-bold">
                {formatKRW(coin.price)}
              </p>
              <p
                className={`text-right text-sm font-bold ${coin.changeRate < 0 ? 'text-fall' : 'text-rise'}`}
              >
                {formatPercent(coin.changeRate)}
              </p>
              <p className="text-right text-sm text-text-primary">
                {formatTradeVolume(coin.tradeVolume24h)}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
