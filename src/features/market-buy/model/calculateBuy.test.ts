import { describe, it, expect } from 'vitest';
import { calculateFee, calculateCost } from './calculateBuy';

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

describe('calculateCost', () => {
  it('빠지는 현금은 주문 금액에 수수료를 더한 값이다', () => {
    expect(calculateCost(100_000n)).toBe(100_050n);
  });

  it('100만원 주문이면 1,000,500원이 빠진다', () => {
    expect(calculateCost(1_000_000n)).toBe(1_000_500n);
  });

  it('수수료 끝수를 버린 뒤 주문 금액에 더한다', () => {
    expect(calculateCost(19_999n)).toBe(20_008n);
  });
});
