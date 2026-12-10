import { describe, expect, it } from 'vitest';
import { toWonAmount } from './toWonAmount';

const PRICE_SCALE = 100_000_000n;

describe('toWonAmount', () => {
  it('0.001개 × 1억 원은 10만 원이다', () => {
    expect(toWonAmount(100_000n, 100_000_000n * PRICE_SCALE)).toBe(100_000n);
  });

  it('0.00061525개 × 83,696,000원은 원 아래 끝수를 버린다', () => {
    expect(toWonAmount(61_525n, 83_696_000n * PRICE_SCALE)).toBe(51_493n);
  });
});
