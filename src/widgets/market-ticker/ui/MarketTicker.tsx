'use client';

type MarketTickerProps = {
  market: string;
  initialPrice: number;
};

export default function MarketTicker({
  market,
  initialPrice,
}: MarketTickerProps) {
  return <div>{`${initialPrice.toLocaleString('ko-KR')} KRW`}</div>;
}
