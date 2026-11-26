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
  const sellPrice = toWonAmount(quantity, currentPrice);
  const buyPrice = toWonAmount(quantity, avgBuyPrice);
  return sellPrice - buyPrice;
}
