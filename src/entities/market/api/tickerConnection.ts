import type { Ticker } from './getCurrentPrice';
import { parseTickerMessage } from '../model/parseTickerMessage';

// 업비트와의 연결 하나를 맡는다: 열고, 닫고, 우리가 닫지 않았는데 끊기면 다시 연다.
// 받은 메시지를 Ticker로 바꿔 store에 넘긴다. 값을 들고 있지는 않는다(그건 tickerStore).

// 소켓에서 실제로 쓰는 다섯 개만 고른 모양. 테스트의 가짜 소켓도 이 다섯 개만 있으면 된다(#60)
export type TickerSocket = Pick<
  WebSocket,
  'onopen' | 'onmessage' | 'onclose' | 'send' | 'close'
>;

// connection이 store에 알리는 자리. store가 만들어 건넨다
export interface TickerConnectionHandlers {
  // 메시지가 쓸 수 있는 Ticker로 바뀌었을 때. 못 쓰는 메시지(null)는 부르지 않는다
  onTicker(ticker: Ticker): void;
  // 우리가 닫지 않았는데 연결이 끊겼을 때. 2초 뒤 다시 여는 건 connection이 알아서 한다
  onDisconnect(): void;
}

// store가 connection에 시키는 자리
export interface TickerConnection {
  // 이 코인들을 구독하며 연결을 연다. 다시 열 때도 같은 codes를 쓴다
  start(codes: string[]): void;
  // 연결을 닫고, 걸려 있던 다시 열기도 취소한다. 이렇게 닫은 건 다시 열지 않는다
  stop(): void;
}

// connect: 소켓을 새로 만들어 돌려주는 함수. 한 번 닫힌 WebSocket은 다시 열 수 없어서
// 소켓 하나가 아니라 만드는 함수를 받는다. 앱은 진짜 업비트 소켓, 테스트는 가짜를 넘긴다
export function createTickerConnection(
  connect: () => TickerSocket,
  handlers: TickerConnectionHandlers,
  reconnectMs = 2000,
): TickerConnection {
  // 지금 쓰는 소켓. 닫았거나 끊겼으면 null. 옛 소켓의 늦은 알림을 거를 때 비교한다
  let socket: TickerSocket | null = null;
  // 업비트에 구독할 코인 코드. start에서 받아 두고 다시 열 때도 쓴다
  let codes: string[] = [];
  // 끊긴 뒤 다시 열기 타이머. stop할 때 취소하려고 들고 있다
  let reconnectTimer: ReturnType<typeof setTimeout> | undefined;

  // 소켓을 하나 새로 만들어 핸들러 셋을 단다. start와 다시 열기가 부른다
  function open() {
    const current = connect();
    socket = current;

    // 연결되면 업비트에 「이 코인들 보내 줘」를 보낸다
    current.onopen = () => {
      current.send(
        JSON.stringify([
          { ticket: crypto.randomUUID() },
          { type: 'ticker', codes },
        ]),
      );
    };

    // 메시지 하나 = 코인 하나. Blob을 text로 바꿔 Ticker로 바꾸고 store에 넘긴다
    current.onmessage = async (event) => {
      // 이 메시지를 보낸 소켓이 지금 소켓이 아니면(닫은 옛 소켓) 무시
      if (current !== socket) return;
      const ticker = parseTickerMessage(await event.data.text());
      if (ticker) handlers.onTicker(ticker);
    };

    // 지금 소켓이 끊겼으면 store에 알리고 reconnectMs 뒤 다시 연다.
    // stop이 닫기 전에 socket을 null로 비우기 때문에, 우리가 닫은 소켓은 여기서 걸러진다
    current.onclose = () => {
      if (current !== socket) return;
      socket = null;
      handlers.onDisconnect();
      reconnectTimer = setTimeout(open, reconnectMs);
    };
  }

  return {
    start(nextCodes: string[]) {
      codes = nextCodes;
      open();
    },
    stop() {
      clearTimeout(reconnectTimer);
      const current = socket;
      // 닫기 전에 비운다. 그래야 닫힌 소켓의 onclose가 다시 열기까지 가지 않는다
      socket = null;
      current?.close();
    },
  };
}
