import { describe, it, expect } from 'vitest';
import {
  amountForPercent,
  calculateCost,
  calculateQuantity,
  calculateAvgPrice,
} from './calculateBuy';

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

describe('amountForPercent', () => {
  it('100만원의 최대는 수수료 몫을 남긴 999,500원이다', () => {
    expect(amountForPercent(1_000_000n, 100n)).toBe(999_500n);
  });

  it('100만원의 50%는 499,750원이다', () => {
    expect(amountForPercent(1_000_000n, 50n)).toBe(499_750n);
  });

  it('100만원의 10%는 99,950원이다', () => {
    expect(amountForPercent(1_000_000n, 10n)).toBe(99_950n);
  });

  it('현금이 0원이면 0원이다', () => {
    expect(amountForPercent(0n, 100n)).toBe(0n);
  });

  it('수수료까지 낸 값이 현금을 넘지 않는다 (10,004원이면 9,999원)', () => {
    expect(amountForPercent(10_004n, 100n)).toBe(9_999n);
  });
});
