import { describe, it, expect } from 'vitest';
import { toScaledPrice } from './toScaledPrice';

describe('toScaledPrice', () => {
  it('86,240,000원의 금액을 변환한다.', () => {
    expect(toScaledPrice(86_240_000)).toBe(8_624_000_000_000_000n);
  });

  it('0.00523원의 금액을 변환한다.', () => {
    expect(toScaledPrice(0.00523)).toBe(523_000n);
  });
});
