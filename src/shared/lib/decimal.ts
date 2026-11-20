export function toDecimalString(value: bigint): string {
  const digits = String(value).padStart(9, '0');
  const slicedDigits = digits.slice(0, -8) + '.' + digits.slice(-8);

  return slicedDigits;
}

export function fromDecimalString(decimal: string): bigint {
  const replacedDecimal = decimal.replaceAll('.', '');
  return BigInt(replacedDecimal);
}
