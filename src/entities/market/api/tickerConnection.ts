import type { Ticker } from '../model/ticker';
import { parseTickerMessage } from '../model/parseTickerMessage';

export type TickerSocket = Pick<
  WebSocket,
  'onopen' | 'onmessage' | 'onclose' | 'send' | 'close'
>;

export interface TickerConnectionHandlers {
  onTicker(ticker: Ticker): void;
  onDisconnect(): void;
}

export interface TickerConnection {
  start(codes: string[]): void;
  stop(): void;
}

export function createTickerConnection(
  connect: () => TickerSocket,
  handlers: TickerConnectionHandlers,
  reconnectMs = 2000,
): TickerConnection {
  let socket: TickerSocket | null = null;
  let codes: string[] = [];
  let reconnectTimer: ReturnType<typeof setTimeout> | undefined;

  function open() {
    const current = connect();
    socket = current;

    current.onopen = () => {
      current.send(
        JSON.stringify([
          { ticket: crypto.randomUUID() },
          { type: 'ticker', codes },
        ]),
      );
    };

    current.onmessage = async (event) => {
      if (current !== socket) return;
      const text = await event.data.text();
      if (current !== socket) return;
      const ticker = parseTickerMessage(text);
      if (ticker) handlers.onTicker(ticker);
    };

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
      socket = null;
      current?.close();
    },
  };
}
