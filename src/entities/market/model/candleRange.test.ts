import { describe, it, expect } from 'vitest';
import { toCandleRange } from './candleRange';

describe('toCandleRange', () => {
  it('정해 둔 기간 값은 그대로 돌려준다', () => {
    expect(toCandleRange('week')).toBe('week');
  });

  it('range가 없으면 day를 돌려준다', () => {
    expect(toCandleRange(undefined)).toBe('day');
  });

  it('물려받은 키는 day로 바꾼다', () => {
    expect(toCandleRange('toString')).toBe('day');
  });
});
