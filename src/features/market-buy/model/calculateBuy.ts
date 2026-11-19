export function calculateFee(amount: bigint): bigint {
  const fee = (amount * 5n) / 10_000n;
  return fee;
}

export function calculateCost(amount: bigint): bigint {
  const fee = calculateFee(amount);
  return fee + amount;
}
