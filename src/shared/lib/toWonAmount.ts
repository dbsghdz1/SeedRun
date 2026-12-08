const SCALE = 100_000_000n;
const QUANTITY_PRICE_DIVISOR = SCALE * SCALE;

export function toWonAmount(quantity: bigint, price: bigint): bigint {
  return (quantity * price) / QUANTITY_PRICE_DIVISOR;
}
