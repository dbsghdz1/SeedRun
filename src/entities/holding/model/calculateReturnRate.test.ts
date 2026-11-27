import { describe, expect, it } from 'vitest';
import { calculateReturnRate } from './calculateReturnRate';

describe('calculateReturnRate', () => {
  it('280,960원 이익 ÷ 4,560,000원이면 6.16%를 616으로 준다', () => {
    expect(calculateReturnRate({ pnl: 280_960n, buyAmount: 4_560_000n })).toBe(
      616n,
    );
  });

  it('77,280원 손해 ÷ 2,150,400원이면 -3.59%다 (0 쪽으로 자른다)', () => {
    expect(calculateReturnRate({ pnl: -77_280n, buyAmount: 2_150_400n })).toBe(
      -359n,
    );
  });

  it('전체 373,670원 이익 ÷ 9,018,400원이면 4.14%다', () => {
    expect(calculateReturnRate({ pnl: 373_670n, buyAmount: 9_018_400n })).toBe(
      414n,
    );
  });

  it('매수금액이 0원이면 0을 준다', () => {
    expect(calculateReturnRate({ pnl: 0n, buyAmount: 0n })).toBe(0n);
  });
});
