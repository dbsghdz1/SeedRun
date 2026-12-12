import { DECIMAL_PLACES } from '@/shared/lib';

export function toScaledPrice(price: number): bigint {
  const priceText = price.toFixed(DECIMAL_PLACES);
  const digits = priceText.replaceAll('.', '');
  return BigInt(digits);
}
