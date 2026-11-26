export function calculateReturnRate({
  pnl,
  buyAmount,
}: {
  pnl: bigint;
  buyAmount: bigint;
}): bigint {
  if (buyAmount === 0n) {
    return 0n;
  }
  return (pnl * 10_000n) / buyAmount;
}
