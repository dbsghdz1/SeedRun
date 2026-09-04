// 나머지는 올린다 — 평균단가가 높을수록 나중 실현손익이 작게 잡혀 시스템에 유리한 쪽이다.
export function calculateAvgBuyPrice(
  heldQuantity: bigint,
  heldAvgPrice: bigint,
  buyQuantity: bigint,
  buyPrice: bigint,
): bigint {
  const totalCost = heldQuantity * heldAvgPrice + buyQuantity * buyPrice;
  const totalQuantity = heldQuantity + buyQuantity;

  if (totalCost % totalQuantity === 0n) {
    return totalCost / totalQuantity;
  }
  return totalCost / totalQuantity + 1n;
}
