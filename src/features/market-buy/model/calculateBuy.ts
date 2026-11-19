export function calculateBuy(amount: bigint): bigint {
  const fee = (amount * 5n) / 10_000n;
  return fee;
}
