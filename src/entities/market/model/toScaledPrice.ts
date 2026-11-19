export function toScaledPrice(price: number): bigint {
  const priceText = price.toFixed(8);
  const digits = priceText.replaceAll('.', '');
  return BigInt(digits);
}
