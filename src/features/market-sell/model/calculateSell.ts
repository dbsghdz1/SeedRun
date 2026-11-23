export function calculateSellQuantity(heldQuantity: bigint, rate: bigint) {
  const result = (heldQuantity * rate) / 100n;
  return result;
}

export function calculateProceeds(quantity: bigint, price: bigint): bigint {
  return (quantity * price) / 10_000_000_000_000_000n;
}
