import { getMyAccount } from '@/entities/account';
import { getHoldings } from '@/entities/holding';
import {
  getCandles,
  getCurrentPrice,
  getKrwMarkets,
  TickerSeed,
  toCandleRange,
} from '@/entities/market';
import type { KrwMarketData } from '@/entities/market';
import { fromDecimalString } from '@/shared/lib/decimal';
import { MarketList } from '@/widgets/market-list';
import { MarketTicker } from '@/widgets/market-ticker';
import { OrderPanel } from '@/widgets/order-panel';
import { PriceChart } from '@/widgets/price-chart';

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

  const allTickers = await getCurrentPrice(
    krwMarkets.map((item) => item.market).join(','),
  );
  const tickers = Object.fromEntries(
    allTickers.map((ticker) => [ticker.market, ticker]),
  );
  const selectedTicker = tickers[selectedMarket.market];
  const candles = await getCandles(selectedMarket.market, range);

  const sortedMarkets = krwMarkets.toSorted(
    (a, b) =>
      (tickers[b.market]?.acc_trade_price_24h ?? 0) -
      (tickers[a.market]?.acc_trade_price_24h ?? 0),
  );

  const account = await getMyAccount();
  const holdings = account ? await getHoldings(account.userId) : [];
  const holding = holdings.find(
    (item) => item.market === selectedMarket.market,
  );
  const heldQuantity = holding ? fromDecimalString(holding.quantity) : 0n;

  return (
    <div className="flex flex-col lg:flex-row xl:h-full gap-4">
      <div className="lg:w-72 h-80 lg:h-auto relative shrink-0 overflow-hidden glass">
        <div className="absolute inset-0">
          <TickerSeed initial={tickers} />
          <MarketList
            markets={sortedMarkets}
            initialTickers={tickers}
            selectedMarket={selectedMarket.market}
          />
        </div>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-4 xl:flex-row">
        <div className="flex flex-col flex-1 min-w-0 gap-4">
          <div className="glass p-6">
            <MarketTicker
              key={selectedMarket.market}
              koreanName={selectedMarket.korean_name}
              initialTicker={selectedTicker}
            />
          </div>
          <div className="h-80 shrink-0 xl:flex-1 xl:min-h-0 glass p-6">
            <PriceChart
              candles={candles}
              market={selectedMarket.market}
              range={range}
            />
          </div>
        </div>
        <div className="w-full shrink-0 self-start glass p-6 xl:w-80">
          <OrderPanel
            key={selectedMarket.market}
            market={selectedMarket}
            price={selectedTicker.trade_price}
            cash={account?.cashKrw ?? null}
            heldQuantity={heldQuantity}
          />
        </div>
      </div>
    </div>
  );
}
