import { describe, expect, it } from 'vitest';
import { formatChangeRate, formatTickerPrice } from './formatTicker';

describe('formatTickerPrice', () => {
  it('큰 가격은 쉼표만 찍는다', () => {
    expect(formatTickerPrice(151280000)).toBe('151,280,000');
  });

  it('1원 미만 가격은 소수를 그대로 보여 준다', () => {
    expect(formatTickerPrice(0.00123)).toBe('0.00123');
  });
});

describe('formatChangeRate', () => {
  it('0.0124는 +1.24%다', () => {
    expect(formatChangeRate(0.0124)).toBe('+1.24%');
  });

  it('-0.0082는 -0.82%다', () => {
    expect(formatChangeRate(-0.0082)).toBe('-0.82%');
  });

  it('0이면 부호 없이 0.00%다', () => {
    expect(formatChangeRate(0)).toBe('0.00%');
  });
});
