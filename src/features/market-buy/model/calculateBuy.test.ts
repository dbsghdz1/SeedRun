import { describe, it, expect } from 'vitest';
import {
  calculateFee,
  calculateCost,
  calculateQuantity,
  calculateAvgPrice,
} from './calculateBuy';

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

describe('calculateQuantity', () => {
  it('수량은 1억분의 1개 단위 정수로 돌려준다', () => {
    expect(calculateQuantity(100_000n, 10_000_000_000_000_000n)).toBe(100_000n);
  });

  it('100만원으로 5천만원짜리 코인을 사면 0.02개다', () => {
    expect(calculateQuantity(1_000_000n, 5_000_000_000_000_000n)).toBe(
      2_000_000n,
    );
  });

  it('1억분의 1개보다 작은 끝수는 버린다', () => {
    expect(calculateQuantity(10_000n, 3_000_000_000_000_000n)).toBe(33_333n);
  });

  it('1원보다 싼 코인도 수량을 계산한다', () => {
    expect(calculateQuantity(10_000n, 523_000n)).toBe(191_204_588_910_133n);
  });
});

describe('calculateAvgPrice', () => {
  it('가진 금액과 산 금액을 합쳐 수량 전체로 나눈다', () => {
    expect(
      calculateAvgPrice(
        100_000n,
        10_000_000_000_000_000n,
        100_000n,
        12_000_000_000_000_000n,
      ),
    ).toBe(11_000_000_000_000_000n);
  });

  it('처음 사면 산 가격이 그대로 평균단가가 된다', () => {
    expect(calculateAvgPrice(0n, 0n, 100_000n, 10_000_000_000_000_000n)).toBe(
      10_000_000_000_000_000n,
    );
  });
});
