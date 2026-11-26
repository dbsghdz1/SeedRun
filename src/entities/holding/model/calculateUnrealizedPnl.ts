import { toWonAmount } from '@/shared/lib/toWonAmount';

export function calculateUnrealizedPnl({
  quantity,
  avgBuyPrice,
  currentPrice,
}: {
  quantity: bigint;
  avgBuyPrice: bigint;
  currentPrice: bigint;
}): bigint {
  const evaluationAmount = toWonAmount(quantity, currentPrice);
  const buyAmount = toWonAmount(quantity, avgBuyPrice);
  return evaluationAmount - buyAmount;
}
