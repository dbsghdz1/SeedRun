import { BuyForm } from '@/features/market-buy';
import { getCandles, getCurrentPrice, getKrwMarkets } from '@/entities/market';
import type { KrwMarketData } from '@/entities/market';
import { MarketList } from '@/widgets/market-list';
import { MarketTicker } from '@/widgets/market-ticker';
import { PriceChart } from '@/widgets/price-chart';
import { SellForm } from '@/features/market-sell';

type ExchangePageProps = {
  searchParams: Promise<{ market?: string }>;
};

const DEFAULT_MARKET: KrwMarketData = {
  market: 'KRW-BTC',
  korean_name: '비트코인',
  english_name: 'Bitcoin',
};

export default async function ExchangePage({
  searchParams,
}: ExchangePageProps) {
  const { market } = await searchParams;
  const krwMarkets = await getKrwMarkets();
  const selectedMarket =
    krwMarkets.find((item) => item.market === market) ?? DEFAULT_MARKET;
  const coinPrice = await getCurrentPrice(selectedMarket.market);
  const candles = await getCandles(selectedMarket.market);
  return (
    <div className="flex h-full gap-4">
      <div className="w-72 overflow-y-auto glass scrollbar-none">
        <MarketList markets={krwMarkets} />
      </div>
      <div className="flex flex-1 flex-col gap-4">
        <div className="glass p-6">
          {selectedMarket.korean_name}
          <MarketTicker
            market={selectedMarket.market}
            initialPrice={coinPrice[0].trade_price}
          />
        </div>
        <div className="flex-1 glass p-6">
          <PriceChart candles={candles} />
        </div>
      </div>
      <div className="w-80 glass self-start p-6">
        <BuyForm market={selectedMarket} />
        <SellForm market={selectedMarket} />
      </div>
    </div>
  );
}
