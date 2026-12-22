import { KrwMarketData, Ticker, toScaledPrice } from '@/entities/market';
import { fromDecimalString, toWonAmount } from '@/shared/lib';
import {
  calculateReturnRate,
  calculateUnrealizedPnl,
} from '@/entities/holding';
import { findKoreanName } from '../lib/findKoreanName';

interface HoldingRecord {
  market: string;
  quantity: string;
  avgBuyPrice: string;
}

export interface HoldingRow {
  market: string;
  koreanName: string;
  quantity: bigint;
  avgBuyPrice: bigint;
  currentPrice: bigint;
  evaluationAmount: bigint;
  pnl: bigint;
  returnRate: bigint;
  buyAmount: bigint;
}
export function toHoldingRows({
  holdings,
  prices,
  krwMarkets,
}: {
  holdings: HoldingRecord[];
  prices: Ticker[];
  krwMarkets: KrwMarketData[];
}): HoldingRow[] {
  return holdings
    .map((holding) => {
      const ticker = prices.find((price) => price.market === holding.market);
      if (!ticker) return null;
      const quantity = fromDecimalString(holding.quantity);
      const avgBuyPrice = fromDecimalString(holding.avgBuyPrice);
      const currentPrice = toScaledPrice(ticker.trade_price);

      const evaluationAmount = toWonAmount(quantity, currentPrice);
      const buyAmount = toWonAmount(quantity, avgBuyPrice);
      const pnl = calculateUnrealizedPnl({
        quantity,
        avgBuyPrice,
        currentPrice,
      });
      const returnRate = calculateReturnRate({ pnl, buyAmount });
      const koreanName = findKoreanName(krwMarkets, holding.market);
      return {
        market: holding.market,
        koreanName,
        quantity,
        avgBuyPrice,
        currentPrice,
        evaluationAmount,
        buyAmount,
        pnl,
        returnRate,
      };
    })
    .filter((row) => row !== null);
}
