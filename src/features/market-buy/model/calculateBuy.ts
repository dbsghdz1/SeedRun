import { calculateFee } from '@/entities/order';
import { DECIMAL_SCALE } from '@/shared/lib/decimal';

export function calculateCost(amount: bigint): bigint {
  const fee = calculateFee(amount);
  return fee + amount;
}

// 수량은 DB numeric(30,8)에 맞춰 1개 = 10^8 인 정수로 다룬다.
// 가격도 같은 배율(1원 = 10^8)로 들어오므로 분자에 한 번 더 곱한다.
export function calculateQuantity(amount: bigint, price: bigint): bigint {
  return (amount * DECIMAL_SCALE * DECIMAL_SCALE) / price;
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

// 수수료까지 내도 현금을 넘지 않는 가장 큰 주문 금액: 금액 × 1.0005 ≤ 현금
export function amountForPercent(cash: bigint, percent: bigint): bigint {
  return (cash * percent * 10_000n) / (100n * 10_005n);
}
