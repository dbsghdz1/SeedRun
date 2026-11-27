const SCALE = 100_000_000n;
const PRICE_DECIMALS = 4;

function withCommas(value: bigint): string {
  return value.toLocaleString('ko-KR');
}

function signOf(value: bigint): string {
  if (value > 0n) return '+';
  if (value < 0n) return '-';
  return '';
}

function abs(value: bigint): bigint {
  return value < 0n ? -value : value;
}

export function formatWon(value: bigint): string {
  return `${withCommas(value)}원`;
}

export function formatSignedWon(value: bigint): string {
  return `${signOf(value)}${withCommas(abs(value))}원`;
}

// 수익률은 % × 100 정수로 받는다. 616n → '+6.16%'
export function formatRate(value: bigint): string {
  const absolute = abs(value);
  const whole = absolute / 100n;
  const fraction = String(absolute % 100n).padStart(2, '0');
  return `${signOf(value)}${whole}.${fraction}%`;
}

// 가격은 1억 배 정수로 받는다. 1,000원 이상은 원까지, 미만은 소수 넷째 자리까지.
export function formatPrice(scaled: bigint): string {
  const whole = scaled / SCALE;
  if (whole >= 1_000n) {
    return `${withCommas(whole)}원`;
  }

  const fraction = String(scaled % SCALE)
    .padStart(8, '0')
    .slice(0, PRICE_DECIMALS)
    .replace(/0+$/, '');

  return fraction === ''
    ? `${withCommas(whole)}원`
    : `${withCommas(whole)}.${fraction}원`;
}
