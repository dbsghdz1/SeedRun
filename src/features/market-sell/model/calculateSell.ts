export function calculateSellQuantity(heldQuantity: bigint, rate: bigint) {
  const result = (heldQuantity * rate) / 100n;
  return result;
}
