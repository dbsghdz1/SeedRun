'use client';

import {
  type CandleRange,
  type KrwMarketData,
  type Ticker,
  tickerStore,
  toCandleRange,
} from '@/entities/market';
import { CHANGE_TEXT_CLASS } from '@/entities/market';
import { formatChangeRate, formatTickerPrice } from '@/shared/lib/format';
import { Icon } from '@/shared/ui/icon';
import { useState, memo, useDeferredValue, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { MESSAGES } from '../config/messages';
import { matchScore } from '../model/matchScore';

// 마켓 코드(KRW-BTC 등)별 시세
type TickerMap = Record<string, Ticker>;

type ScoredMarket = { item: KrwMarketData; score: number };

type MarketListProps = {
  markets: KrwMarketData[];
  initialTickers: TickerMap;
  selectedMarket: string;
};

const ROW =
  'grid grid-cols-[minmax(0,1fr)_auto_4.25rem] items-center gap-3 px-4';
const ROW_SELECTED = 'bg-line-soft';
const ROW_IDLE = 'hover:bg-line-soft';

export default function MarketList({
  markets,
  initialTickers,
  selectedMarket,
}: MarketListProps) {
  const params = useSearchParams().get('range');
  const range = toCandleRange(params ?? undefined);
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const keyword = deferredQuery.trim();
  const tickers = useSyncExternalStore(
    tickerStore.subscribe,
    () => {
      const map = tickerStore.getSnapshot();
      return Object.keys(map).length > 0 ? map : initialTickers;
    },
    () => initialTickers,
  );

  const filtered =
    keyword === ''
      ? markets
      : markets
          .map((item) => ({ item, score: matchScore(item, keyword) }))
          .filter((coin): coin is ScoredMarket => coin.score !== null)
          .toSorted((a, b) => a.score - b.score)
          .map((coin) => coin.item);

  return (
    <div className="flex h-full flex-col">
      <label className="m-4 flex h-11 items-center gap-2 rounded-control border border-line px-3 text-text-tertiary">
        <Icon name="search" className="size-4" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={MESSAGES.searchPlaceholder}
          className="w-full bg-transparent text-sm text-text-primary outline-none placeholder:text-text-tertiary"
        />
      </label>

      <div
        className={`${ROW} border-b border-line-soft pb-2 text-xs text-text-tertiary`}
      >
        <span>{MESSAGES.columnCoin}</span>
        <span className="text-right">{MESSAGES.columnPrice}</span>
        <span className="text-right">{MESSAGES.columnChange}</span>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-none">
        {filtered.map((item) => {
          const ticker = tickers[item.market];
          const isSelected = item.market === selectedMarket;
          const colorClass = ticker
            ? CHANGE_TEXT_CLASS[ticker.change]
            : 'text-text-tertiary';

          return (
            <MarketRow
              key={item.market}
              item={item}
              isSelected={isSelected}
              colorClass={colorClass}
              ticker={ticker}
              range={range}
            />
          );
        })}
      </div>
    </div>
  );
}

type MarketRowProps = {
  item: KrwMarketData;
  isSelected: boolean;
  colorClass: string;
  ticker?: Ticker;
  range: CandleRange;
};

const MarketRow = memo(function MarketRow({
  item,
  isSelected,
  colorClass,
  ticker,
  range,
}: MarketRowProps) {
  return (
    <Link
      href={`?market=${item.market}&range=${range}`}
      className={`${ROW} h-13 border-b border-line-soft ${isSelected ? ROW_SELECTED : ROW_IDLE}`}
    >
      <div className="min-w-0">
        <div className="truncate text-sm font-semibold text-text-primary">
          {item.korean_name}
        </div>
        <div className="text-xs text-text-tertiary">
          {item.market.replace('KRW-', '')}
        </div>
      </div>
      <span className={`text-right text-sm tabular-nums ${colorClass}`}>
        {ticker ? formatTickerPrice(ticker.trade_price) : '-'}
      </span>
      <span className={`text-right text-xs tabular-nums ${colorClass}`}>
        {ticker ? formatChangeRate(ticker.signed_change_rate) : '-'}
      </span>
    </Link>
  );
});
