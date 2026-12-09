import type { Ticker } from '../model/ticker';
import { createTickerConnection, TickerSocket } from './tickerConnection';

export type TickerMap = Record<string, Ticker>;

export interface TickerStore {
  subscribe(onChange: () => void): () => void;
  getSnapshot(): TickerMap;
  seed(initial: TickerMap): void;
}

export interface TickerStoreOptions {
  connect: () => TickerSocket;
  flushMs?: number;
  reconnectMs?: number;
}

export function createTickerStore({
  connect,
  flushMs = 500,
  reconnectMs = 2000,
}: TickerStoreOptions): TickerStore {
  let tickers: TickerMap = {};
  let pending: TickerMap = {};
  let stale = true;
  const listeners = new Set<() => void>();
  let flushTimer: ReturnType<typeof setInterval> | undefined;

  const connection = createTickerConnection(
    connect,
    {
      onTicker(ticker: Ticker) {
        pending[ticker.market] = ticker;
      },
      onDisconnect() {
        stale = true;
        pending = {};
      },
    },
    reconnectMs,
  );

  function flush() {
    if (Object.keys(pending).length === 0) return;
    tickers = { ...tickers, ...pending };
    pending = {};
    stale = false;
    listeners.forEach((onchange) => onchange());
  }

  let started = false;
  function startIfReady() {
    if (started || listeners.size === 0) return;
    const codes = Object.keys(tickers);
    if (codes.length === 0) return;
    started = true;
    connection.start(codes);
    flushTimer = setInterval(flush, flushMs);
  }

  function stop() {
    started = false;
    stale = true;
    connection.stop();
    clearInterval(flushTimer);
    pending = {};
  }
  return {
    subscribe(onChange: () => void) {
      listeners.add(onChange);
      startIfReady();
      return () => {
        listeners.delete(onChange);
        if (listeners.size === 0) stop();
      };
    },
    getSnapshot() {
      return tickers;
    },
    seed(initial: TickerMap) {
      if (!stale) {
        const newCoinKey = Object.keys(initial).filter(
          (key) => !(key in tickers),
        );

        if (newCoinKey.length === 0) {
          return;
        }
        tickers = { ...initial, ...tickers };
      } else {
        tickers = initial;
      }
      listeners.forEach((onChange) => onChange());
      startIfReady();
    },
  };
}

export const tickerStore = createTickerStore({
  connect: () => new WebSocket('wss://api.upbit.com/websocket/v1'),
});
