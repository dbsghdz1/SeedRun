import { toWonAmount } from '@/shared/lib/toWonAmount';

export function calculateSellQuantity(
  heldQuantity: bigint,
  rate: bigint,
): bigint {
  const result = (heldQuantity * rate) / 100n;
  return result;
}

export function calculateRealizedPnl(
  proceeds: bigint,
  fee: bigint,
  quantity: bigint,
  avgBuyPrice: bigint,
): bigint {
  const buyAmount = toWonAmount(quantity, avgBuyPrice);
  const result = proceeds - fee - buyAmount;
  return result;
}

export function calculateNetProceeds(proceeds: bigint, fee: bigint): bigint {
  return proceeds - fee;
}
