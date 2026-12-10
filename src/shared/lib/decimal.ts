export const DECIMAL_PLACES = 8;
export const DECIMAL_SCALE = 10n ** BigInt(DECIMAL_PLACES);

export function toDecimalString(value: bigint): string {
  const digits = String(value).padStart(DECIMAL_PLACES + 1, '0');
  const slicedDigits =
    digits.slice(0, -DECIMAL_PLACES) + '.' + digits.slice(-DECIMAL_PLACES);

  return slicedDigits;
}

export function fromDecimalString(decimal: string): bigint {
  const replacedDecimal = decimal.replaceAll('.', '');
  return BigInt(replacedDecimal);
}
