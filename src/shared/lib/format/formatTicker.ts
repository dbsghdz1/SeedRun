import { EOK_UNIT, LOCALE, WON_UNIT } from './constants';

// 업비트가 주는 JS 숫자를 화면에 보여 줄 때만 쓴다. 돈 계산은 bigint 함수로 한다.

export function formatTickerPrice(price: number): string {
  return price.toLocaleString(LOCALE, { maximumFractionDigits: 8 });
}

export function formatTickerWon(price: number): string {
  return `${formatTickerPrice(price)}${WON_UNIT}`;
}

// 거래대금처럼 큰 금액을 억 단위로. 312,456,789,012 → '3,124억'
export function formatEok(won: number): string {
  return `${Math.floor(won / 100_000_000).toLocaleString(LOCALE)}${EOK_UNIT}`;
}

// 0.0124 → '+1.24%'
export function formatChangeRate(rate: number): string {
  const percent = (rate * 100).toFixed(2);
  return rate > 0 ? `+${percent}%` : `${percent}%`;
}
