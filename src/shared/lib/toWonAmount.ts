export function toWonAmount(quantity: bigint, price: bigint): bigint {
  return (quantity * price) / 10_000_000_000_000_000n;
}
