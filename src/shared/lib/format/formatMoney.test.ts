import { describe, expect, it } from 'vitest';
import {
  formatNumber,
  formatPrice,
  formatRate,
  formatSignedWon,
  formatWon,
} from './formatMoney';

const PRICE_SCALE = 100_000_000n;

describe('formatNumber', () => {
  it('세 자리마다 쉼표만 찍는다', () => {
    expect(formatNumber(10_544_410n)).toBe('10,544,410');
  });
});

describe('formatWon', () => {
  it('세 자리마다 쉼표를 찍고 원을 붙인다', () => {
    expect(formatWon(10_544_410n)).toBe('10,544,410원');
  });

  it('0원도 그대로 보여 준다', () => {
    expect(formatWon(0n)).toBe('0원');
  });
});

describe('formatSignedWon', () => {
  it('이익이면 + 를 붙인다', () => {
    expect(formatSignedWon(373_670n)).toBe('+373,670원');
  });

  it('손해면 - 를 붙인다', () => {
    expect(formatSignedWon(-77_280n)).toBe('-77,280원');
  });

  it('0이면 부호를 붙이지 않는다', () => {
    expect(formatSignedWon(0n)).toBe('0원');
  });
});

describe('formatRate', () => {
  it('616은 +6.16%다', () => {
    expect(formatRate(616n)).toBe('+6.16%');
  });

  it('-359는 -3.59%다', () => {
    expect(formatRate(-359n)).toBe('-3.59%');
  });

  it('-5는 -0.05%다 (1% 미만 음수도 부호를 지킨다)', () => {
    expect(formatRate(-5n)).toBe('-0.05%');
  });

  it('0은 0.00%다', () => {
    expect(formatRate(0n)).toBe('0.00%');
  });
});

describe('formatPrice', () => {
  it('1,000원 이상은 원 아래를 버리고 쉼표를 찍는다', () => {
    expect(formatPrice(151_280_000n * PRICE_SCALE)).toBe('151,280,000원');
  });

  it('1,000원 이상이면 원 아래 끝수가 있어도 버린다', () => {
    expect(formatPrice(2_340_123_45_678_901n)).toBe('2,340,123원');
  });

  it('1,000원 미만은 소수 넷째 자리까지 보이고 끝의 0은 뺀다', () => {
    expect(formatPrice(512_30_000_000n)).toBe('512.3원');
  });

  it('1원 미만도 앞의 0을 지킨다', () => {
    expect(formatPrice(1_234_000n)).toBe('0.0123원');
  });
});
