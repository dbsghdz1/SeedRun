import { describe, expect, it } from 'vitest';
import {
  formatChangeRate,
  formatEok,
  formatTickerPrice,
  formatTickerWon,
} from './formatTicker';

describe('formatTickerWon', () => {
  it('가격 뒤에 원을 붙인다', () => {
    expect(formatTickerWon(151280000)).toBe('151,280,000원');
  });
  it('소수 가격에도 원을 붙인다', () => {
    expect(formatTickerWon(0.00123)).toBe('0.00123원');
  });
});

describe('formatEok', () => {
  it('312,456,789,012원은 3,124억이다 (억 아래는 버림)', () => {
    expect(formatEok(312456789012.7)).toBe('3,124억');
  });

  it('1억 미만은 0억이다', () => {
    expect(formatEok(99999999)).toBe('0억');
  });
});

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
