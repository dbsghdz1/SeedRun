import { describe, expect, it } from 'vitest';
import {
  calculateNetProceeds,
  calculateRealizedPnl,
  calculateSellQuantity,
} from './calculateSell';

const PRICE_SCALE = 100_000_000n;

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

describe('calculateRealizedPnl', () => {
  it('이익이면 수수료를 뺀 차익이다', () => {
    expect(
      calculateRealizedPnl(110_000n, 55n, 100_000n, 100_000_000n * PRICE_SCALE),
    ).toBe(9_945n);
  });

  it('손해면 수수료까지 더해진 음수다', () => {
    expect(
      calculateRealizedPnl(90_000n, 45n, 100_000n, 100_000_000n * PRICE_SCALE),
    ).toBe(-10_045n);
  });
});

describe('calculateNetProceeds', () => {
  it('매도 대금에서 수수료를 뺀 금액이다', () => {
    expect(calculateNetProceeds(110_000n, 55n)).toBe(109_945n);
  });

  it('수수료가 0이면 매도 대금 그대로다', () => {
    expect(calculateNetProceeds(1_000n, 0n)).toBe(1_000n);
  });
});
