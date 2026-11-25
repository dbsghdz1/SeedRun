export function calculateFee(amount: bigint): bigint {
  const fee = (amount * 5n) / 10_000n;
  return fee;
}

export function calculateCost(amount: bigint): bigint {
  const fee = calculateFee(amount);
  return fee + amount;
}

// 수량은 DB numeric(30,8)에 맞춰 1개 = 10^8 인 정수로 다룬다.
// 가격도 같은 배율(1원 = 10^8)로 들어오므로 분자에 한 번 더 곱한다.
const QUANTITY_SCALE = 100_000_000n;

export function calculateQuantity(amount: bigint, price: bigint): bigint {
  return (amount * QUANTITY_SCALE * QUANTITY_SCALE) / price;
}

export function calculateAvgPrice(
  heldQuantity: bigint,
  heldAvgPrice: bigint,
  buyQuantity: bigint,
  buyPrice: bigint,
): bigint {
  const totalQuantity = heldQuantity + buyQuantity;
  const totalPrice = heldQuantity * heldAvgPrice + buyQuantity * buyPrice;

  return totalPrice / totalQuantity;
}
