import { sumRealizedPnl } from './sumRealizedPnl';
import { describe, expect, it } from 'vitest';

describe('sumRealizedPnl', () => {
  it('주문이 없으면 0원이다.', () => {
    expect(sumRealizedPnl([])).toBe(0n);
  });

  it('매수만 있으면 실현손익이 없어 0원이다.', () => {
    expect(sumRealizedPnl([{ realizedPnl: null }, { realizedPnl: null }])).toBe(
      0n,
    );
  });

  it('이익과 손실 매도를 더하고 매수는 건너뛴다.', () => {
    expect(
      sumRealizedPnl([
        { realizedPnl: -68_910n },
        { realizedPnl: null },
        { realizedPnl: 9_945n },
      ]),
    ).toBe(-58_965n);
  });
});
