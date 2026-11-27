import { describe, expect, it } from 'vitest';
import { summarizePortfolio } from './summarizePortfolio';

describe('summarizePortfolio', () => {
  it('시안의 네 코인과 현금을 합치면 총자산 10,544,410원, 수익률 4.14%다', () => {
    const summary = summarizePortfolio({
      cashKrw: 1_152_340n,
      holdings: [
        { buyAmount: 4_560_000n, evaluationAmount: 4_840_960n },
        { buyAmount: 2_150_400n, evaluationAmount: 2_073_120n },
        { buyAmount: 1_638_000n, evaluationAmount: 1_774_240n },
        { buyAmount: 670_000n, evaluationAmount: 703_750n },
      ],
    });

    expect(summary).toEqual({
      totalBuyAmount: 9_018_400n,
      totalEvaluationAmount: 9_392_070n,
      totalPnl: 373_670n,
      totalReturnRate: 414n,
      totalAsset: 10_544_410n,
    });
  });

  it('코인이 없으면 합계는 0이고 총자산은 현금과 같다', () => {
    const summary = summarizePortfolio({
      cashKrw: 10_000_000n,
      holdings: [],
    });

    expect(summary).toEqual({
      totalBuyAmount: 0n,
      totalEvaluationAmount: 0n,
      totalPnl: 0n,
      totalReturnRate: 0n,
      totalAsset: 10_000_000n,
    });
  });
});
