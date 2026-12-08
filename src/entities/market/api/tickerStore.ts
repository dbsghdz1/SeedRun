import type { Ticker } from './getCurrentPrice';
import { createTickerConnection, TickerSocket } from './tickerConnection';

// 시세를 한곳에 들고 있다가 0.5초마다 모아서 구독자(목록, 현재가)에게 알린다.
// 업비트 연결은 tickerConnection에 맡기고, 소켓은 직접 모른다.

// 'KRW-BTC' 같은 코인 코드 → 그 코인의 Ticker
export type TickerMap = Record<string, Ticker>;

// 밖(목록, 현재가, 첫 값 넣기)에 공개하는 세 메서드. useSyncExternalStore에 그대로 넘길 수 있는 모양
export interface TickerStore {
  // 맵이 바뀌면 불릴 함수를 등록한다. 돌려받은 함수를 부르면 구독이 끊긴다.
  // 구독자가 0에서 1이 되면 연결을 열고, 1에서 0이 되면 닫는다
  subscribe(onChange: () => void): () => void;
  // 지금 맵. 안 바뀌었으면 늘 같은 객체를 돌려준다(새 객체면 React가 무한히 다시 그린다)
  getSnapshot(): TickerMap;
  // 서버가 페이지를 만들 때 받은 값. 저장소가 아직 최신이 아닐 때만 받아들인다
  seed(initial: TickerMap): void;
}

// createTickerStore에 넘기는 설정. 테스트는 가짜 connect와 짧은 시간을 넘긴다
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
  // 전체 맵. 바꿀 때는 고치지 않고 새 객체로 갈아 끼운다
  let tickers: TickerMap = {};
  // flushMs 동안 모은 묶음. 같은 코인이 여러 번 오면 마지막 값만 남는다
  let pending: TickerMap = {};
  // 아직 최신이 아님: 처음, 떠났다 돌아옴, 끊긴 뒤. 연결 뒤 첫 묶음이 들어오면 false.
  // true인 동안에는 seed(서버 값)가 이긴다
  let stale = true;
  // 구독자들. 맵이 바뀌면 다 부른다
  const listeners = new Set<() => void>();
  let flushTimer: ReturnType<typeof setInterval> | undefined;

  // 연결은 하나. Ticker가 오면 묶음에 넣고, 끊기면 stale을 켠다
  const connection = createTickerConnection(
    connect,
    {
      onTicker(ticker: Ticker) {
        pending[ticker.market] = ticker;
      },
      onDisconnect() {
        stale = true;
      },
    },
    reconnectMs,
  );

  // flushMs마다: 묶음을 맵에 덮어써 새 맵으로 갈아 끼우고 구독자를 부른다
  function flush() {
    if (Object.keys(pending).length === 0) return;
    tickers = { ...tickers, ...pending };
    pending = {};
    stale = false;
    listeners.forEach((onchange) => onchange());
  }

  let started = false;
  // 구독자도 있고 구독할 코인 코드(맵의 키)도 있을 때만 연다.
  // React는 자식 effect를 먼저 돌려서 구독이 seed보다 먼저 올 수 있다. 그래서 subscribe와 seed 둘 다 부른다
  function startIfReady() {
    if (started || listeners.size === 0) return;
    const codes = Object.keys(tickers);
    if (codes.length === 0) return;
    started = true;
    connection.start(codes);
    flushTimer = setInterval(flush, flushMs);
  }

  // 마지막 구독자가 빠지면: 연결과 타이머를 멈춘다. 돌아오면 seed가 이기도록 stale을 켠다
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
      if (!stale) return;
      tickers = initial;
      listeners.forEach((onChange) => onChange());
      startIfReady();
    },
  };
}

// 앱 전체가 같이 쓰는 하나. 서버에서 import돼도 구독이 없으니 소켓은 안 열린다
export const tickerStore = createTickerStore({
  connect: () => new WebSocket('wss://api.upbit.com/websocket/v1'),
});
