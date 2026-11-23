import { describe, expect, it } from 'vitest';
import { calculateSell } from './calculateSell';

describe('calculateSell', () => {
  it('100%면 보유 수량 전체를 판다', () => {
    expect(calculateSell(61_525n, 100n)).toBe(61_525n);
  });

  it('50%면 절반을 팔고 끝수는 버린다', () => {
    expect(calculateSell(61_525n, 50n)).toBe(30_762n);
  });

  it('25%면 4분의 1을 팔고 끝수는 버린다', () => {
    expect(calculateSell(61_525n, 25n)).toBe(15_381n);
  });

  it('10%면 10분의 1을 팔고 끝수는 버린다', () => {
    expect(calculateSell(61_525n, 10n)).toBe(6_152n);
  });
});
