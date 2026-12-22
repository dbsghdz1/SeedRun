import { calculateReturnRate } from './calculateReturnRate';

type HoldingAmounts = {
  buyAmount: bigint;
  evaluationAmount: bigint;
};

export interface PortfolioTotals {
  totalBuyAmount: bigint;
  totalEvaluationAmount: bigint;
  totalPnl: bigint;
  totalReturnRate: bigint;
  totalAsset: bigint;
}

export function summarizePortfolio({
  cashKrw,
  holdings,
}: {
  cashKrw: bigint;
  holdings: HoldingAmounts[];
}): PortfolioTotals {
  const totalBuyAmount = holdings.reduce(
    (sum, holding) => sum + holding.buyAmount,
    0n,
  );
  const totalEvaluationAmount = holdings.reduce(
    (sum, holding) => sum + holding.evaluationAmount,
    0n,
  );
  const totalPnl = totalEvaluationAmount - totalBuyAmount;
  const totalReturnRate = calculateReturnRate({
    pnl: totalPnl,
    buyAmount: totalBuyAmount,
  });

  return {
    totalBuyAmount,
    totalEvaluationAmount,
    totalPnl,
    totalReturnRate,
    totalAsset: cashKrw + totalEvaluationAmount,
  };
}
