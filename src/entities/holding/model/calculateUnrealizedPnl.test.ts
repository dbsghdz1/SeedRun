import { describe, expect, it } from 'vitest';
import { calculateUnrealizedPnl } from './calculateUnrealizedPnl';

const PRICE_SCALE = 100_000_000n;

describe('calculateUnrealizedPnl', () => {
  it('0.032개를 142,500,000원에 사서 151,280,000원이면 280,960원 이익이다', () => {
    expect(
      calculateUnrealizedPnl({
        quantity: 3_200_000n,
        avgBuyPrice: 142_500_000n * PRICE_SCALE,
        currentPrice: 151_280_000n * PRICE_SCALE,
      }),
    ).toBe(280_960n);
  });

  it('0.42개를 5,120,000원에 사서 4,936,000원이면 77,280원 손해다', () => {
    expect(
      calculateUnrealizedPnl({
        quantity: 42_000_000n,
        avgBuyPrice: 5_120_000n * PRICE_SCALE,
        currentPrice: 4_936_000n * PRICE_SCALE,
      }),
    ).toBe(-77_280n);
  });

  it('매수금액과 평가금액을 각각 원 아래에서 버린 뒤 뺀다', () => {
    expect(
      calculateUnrealizedPnl({
        quantity: 61_525n,
        avgBuyPrice: 83_000_000n * PRICE_SCALE,
        currentPrice: 83_700_000n * PRICE_SCALE,
      }),
    ).toBe(431n);
  });
});
