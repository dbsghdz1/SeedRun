import { BuyForm } from '@/features/market-buy';
import {
  getCandles,
  getCurrentPrice,
  getKrwMarkets,
  toCandleRange,
} from '@/entities/market';
import type { KrwMarketData } from '@/entities/market';
import { MarketList } from '@/widgets/market-list';
import { MarketTicker } from '@/widgets/market-ticker';
import { PriceChart } from '@/widgets/price-chart';
import { SellForm } from '@/features/market-sell';

type ExchangePageProps = {
  searchParams: Promise<{ market?: string; range?: string }>;
};

const DEFAULT_MARKET: KrwMarketData = {
  market: 'KRW-BTC',
  korean_name: '비트코인',
  english_name: 'Bitcoin',
};

export default async function ExchangePage({
  searchParams,
}: ExchangePageProps) {
  const { market, range: rangeParam } = await searchParams;
  const range = toCandleRange(rangeParam);
  const krwMarkets = await getKrwMarkets();
  const selectedMarket =
    krwMarkets.find((item) => item.market === market) ?? DEFAULT_MARKET;

  // 원화 마켓 전체 시세를 요청 한 번으로 받아 목록과 선택 코인이 같이 쓴다
  const allTickers = await getCurrentPrice(
    krwMarkets.map((item) => item.market).join(','),
  );
  const tickers = Object.fromEntries(
    allTickers.map((ticker) => [ticker.market, ticker]),
  );
  const selectedTicker = tickers[selectedMarket.market];
  const candles = await getCandles(selectedMarket.market, range);
  return (
    <div className="flex h-full gap-4">
      <div className="w-72 shrink-0 overflow-hidden glass">
        <MarketList
          markets={krwMarkets}
          tickers={tickers}
          selectedMarket={selectedMarket.market}
        />
      </div>
      <div className="flex flex-1 flex-col gap-4">
        <div className="glass p-6">
          {/* 코인을 바꾸면 key가 바뀌어 새 코인의 첫 값으로 다시 시작한다 */}
          <MarketTicker
            key={selectedMarket.market}
            koreanName={selectedMarket.korean_name}
            initialTicker={selectedTicker}
          />
        </div>
        <div className="min-h-0 flex-1 glass p-6">
          <PriceChart
            candles={candles}
            market={selectedMarket.market}
            range={range}
          />
        </div>
      </div>
      <div className="w-80 glass self-start p-6">
        <BuyForm market={selectedMarket} />
        <SellForm market={selectedMarket} />
      </div>
    </div>
  );
}
