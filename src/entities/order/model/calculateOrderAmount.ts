export function calculateOrderAmount(price: bigint, quantity: bigint): bigint {
  const orderAmount = (price * quantity) / 100_000_000n;

  if ((price * quantity) % 100_000_000n === 0n) {
    return orderAmount;
  }
  return orderAmount + 1n;
}
