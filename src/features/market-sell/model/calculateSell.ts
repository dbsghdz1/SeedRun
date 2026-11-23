export function calculateSell(amount: bigint, rate: bigint) {
  const result = (amount * rate) / 100n;
  return result;
}
