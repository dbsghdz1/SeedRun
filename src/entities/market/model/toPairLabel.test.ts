import { describe, expect, it } from 'vitest';
import { toPairLabel } from './toPairLabel';

describe('toPairLabel', () => {
  it('KRW-BTC를 BTC/KRW로 바꾼다', () => {
    expect(toPairLabel('KRW-BTC')).toBe('BTC/KRW');
  });

  it('KRW-DOGE를 DOGE/KRW로 바꾼다', () => {
    expect(toPairLabel('KRW-DOGE')).toBe('DOGE/KRW');
  });
});
