import { DECIMAL_PLACES, DECIMAL_SCALE } from '../decimal';
import { LOCALE, WON_UNIT } from './constants';

const PRICE_DECIMALS = 4;

export function formatNumber(value: bigint): string {
  return value.toLocaleString(LOCALE);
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
  return `${formatNumber(value)}${WON_UNIT}`;
}

export function formatSignedWon(value: bigint): string {
  return `${signOf(value)}${formatNumber(abs(value))}${WON_UNIT}`;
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
  const whole = scaled / DECIMAL_SCALE;
  if (whole >= 1_000n) {
    return `${formatNumber(whole)}${WON_UNIT}`;
  }

  const fraction = String(scaled % DECIMAL_SCALE)
    .padStart(DECIMAL_PLACES, '0')
    .slice(0, PRICE_DECIMALS)
    .replace(/0+$/, '');

  return fraction === ''
    ? `${formatNumber(whole)}${WON_UNIT}`
    : `${formatNumber(whole)}.${fraction}${WON_UNIT}`;
}
