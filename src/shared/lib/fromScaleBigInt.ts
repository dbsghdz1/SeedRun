export function fromScaleBigInt(value: bigint, scale: number): string {
  let stringValue = value.toString();
  const length = stringValue.length;

  if (length < scale) {
    stringValue = stringValue.padStart(scale, '0');
  }

  let firstNumber = stringValue.slice(0, -scale);
  const lastNumber = stringValue.slice(-scale);

  if (firstNumber === '') {
    firstNumber = '0';
  }

  return firstNumber + '.' + lastNumber;
}
