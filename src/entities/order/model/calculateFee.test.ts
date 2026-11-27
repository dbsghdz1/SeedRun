import { calculateFee } from '@/entities/order';
import { describe, expect, it } from 'vitest';

describe('calculateFee', () => {
  it('10만원 금액의 수수료를 구한다.', () => {
    expect(calculateFee(100_000n)).toBe(50n);
  });

  it('100만원 금액의 수수료를 구한다.', () => {
    expect(calculateFee(1_000_000n)).toBe(500n);
  });

  it('19,999원 금액의 수수료를 구한다.', () => {
    expect(calculateFee(19_999n)).toBe(9n);
  });
});
