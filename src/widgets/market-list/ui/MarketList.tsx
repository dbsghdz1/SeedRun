'use client';

import {
  type CandleRange,
  type KrwMarketData,
  type Ticker,
  toCandleRange,
} from '@/entities/market';
import { CHANGE_TEXT_CLASS } from '@/entities/market';
import { formatChangeRate, formatTickerPrice } from '@/shared/lib/format';
import { Icon } from '@/shared/ui/icon';
import { useState, useEffect, memo, useDeferredValue } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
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

const TICKER_FLUSH_MS = 500;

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
  const [tickers, setTickers] = useState<TickerMap>(initialTickers);
  const codes = markets
    .map((item) => item.market)
    .toSorted()
    .join(',');
  useEffect(() => {
    const socket = new WebSocket('wss://api.upbit.com/websocket/v1');

    let pending: TickerMap = {};
    socket.onopen = () => {
      socket.send(
        JSON.stringify([
          { ticket: crypto.randomUUID() },
          { type: 'ticker', codes: codes.split(',') },
        ]),
      );
    };

    socket.onmessage = async (event) => {
      const data = JSON.parse(await event.data.text());
      // 상장 직후 체결이 아직 없는 코인은 trade_price가 null로 온다 (예: KRW-STRK)
      if (data.trade_price === null) return;
      const next: Ticker = {
        market: data.code,
        trade_price: data.trade_price,
        change: data.change,
        signed_change_rate: data.signed_change_rate,
        signed_change_price: data.signed_change_price,
        high_price: data.high_price,
        low_price: data.low_price,
        acc_trade_price_24h: data.acc_trade_price_24h,
      };
      pending[data.code] = next;
    };

    const interval = setInterval(() => {
      const batch = pending;
      if (Object.keys(batch).length === 0) return;
      setTickers((prev) => ({ ...prev, ...batch }));
      pending = {};
    }, TICKER_FLUSH_MS);
    return () => {
      socket.close();
      clearInterval(interval);
    };
  }, [codes]);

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
          placeholder="코인명 또는 심볼 검색"
          className="w-full bg-transparent text-sm text-text-primary outline-none placeholder:text-text-tertiary"
        />
      </label>

      <div
        className={`${ROW} border-b border-line-soft pb-2 text-xs text-text-tertiary`}
      >
        <span>코인</span>
        <span className="text-right">현재가</span>
        <span className="text-right">전일 대비</span>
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
