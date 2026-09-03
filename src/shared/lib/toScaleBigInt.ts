export function toScaleBigInt(value: string, scale: number): bigint {
  let firstValue = '';
  let lastValue = '';

  const splitValue = value.split('.');
  firstValue = splitValue[0];
  lastValue = splitValue[1] ?? '';

  const bigintValue = firstValue + lastValue.padEnd(scale, '0');

  return BigInt(bigintValue);
}
