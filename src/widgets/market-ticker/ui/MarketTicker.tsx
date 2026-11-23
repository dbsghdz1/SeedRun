'use client';

import { useEffect, useState } from 'react';

type MarketTickerProps = {
  market: string;
  initialPrice: number;
};

export default function MarketTicker({
  market,
  initialPrice,
}: MarketTickerProps) {
  const [price, setPrice] = useState<number>(initialPrice);
  useEffect(() => {
    const socket = new WebSocket('wss://api.upbit.com/websocket/v1');

    socket.onopen = () => {
      socket.send(
        JSON.stringify([
          { ticket: crypto.randomUUID() },
          { type: 'ticker', codes: [market] },
        ]),
      );
    };

    socket.onmessage = async (event) => {
      const data = JSON.parse(await event.data.text());
      setPrice(data.trade_price);
    };
    return () => socket.close();
  }, [market]);
  return <div>{`${price.toLocaleString('ko-KR')} KRW`}</div>;
}
