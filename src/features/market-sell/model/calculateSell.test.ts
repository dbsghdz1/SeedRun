import { describe, expect, it } from 'vitest';
import {
  calculateProceeds,
  calculateRealizedPnl,
  calculateSellQuantity,
} from './calculateSell';

const WON = 100_000_000n;

describe('calculateSellQuantity', () => {
  it('100%면 보유 수량 전체를 판다', () => {
    expect(calculateSellQuantity(61_525n, 100n)).toBe(61_525n);
  });

  it('50%면 절반을 팔고 끝수는 버린다', () => {
    expect(calculateSellQuantity(61_525n, 50n)).toBe(30_762n);
  });

  it('25%면 4분의 1을 팔고 끝수는 버린다', () => {
    expect(calculateSellQuantity(61_525n, 25n)).toBe(15_381n);
  });

  it('10%면 10분의 1을 팔고 끝수는 버린다', () => {
    expect(calculateSellQuantity(61_525n, 10n)).toBe(6_152n);
  });
});

describe('calculateProceeds', () => {
  it('0.001개를 1억 원에 팔면 10만 원이다', () => {
    expect(calculateProceeds(100_000n, 100_000_000n * WON)).toBe(100_000n);
  });

  it('0.00061525개를 83,696,000원에 팔면 원 아래 끝수를 버린다', () => {
    expect(calculateProceeds(61_525n, 83_696_000n * WON)).toBe(51_493n);
  });
});

describe('calculateRealizedPnl', () => {
  it('이익이면 수수료를 뺀 차익이다', () => {
    expect(
      calculateRealizedPnl(110_000n, 55n, 100_000n, 100_000_000n * WON),
    ).toBe(9_945n);
  });

  it('손해면 수수료까지 더해진 음수다', () => {
    expect(
      calculateRealizedPnl(90_000n, 45n, 100_000n, 100_000_000n * WON),
    ).toBe(-10_045n);
  });
});
