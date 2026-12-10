import { DECIMAL_SCALE } from './decimal';

const QUANTITY_PRICE_DIVISOR = DECIMAL_SCALE * DECIMAL_SCALE;

export function toWonAmount(quantity: bigint, price: bigint): bigint {
  return (quantity * price) / QUANTITY_PRICE_DIVISOR;
}
