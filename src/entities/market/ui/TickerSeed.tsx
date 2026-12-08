'use client';
import { useEffect } from 'react';
import { type TickerMap, tickerStore } from '../api/tickerStore';

type TickerSeedProps = {
  initial: TickerMap;
};
export default function TickerSeed({ initial }: TickerSeedProps) {
  useEffect(() => {
    tickerStore.seed(initial);
  }, [initial]);
  return null;
}
