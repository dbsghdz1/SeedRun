import { describe, it, expect } from 'vitest';
import { toDecimalString, fromDecimalString } from './decimal';

describe('toDecimalString', () => {
  it('1보다 작은 값은 앞을 0으로 채운다', () => {
    expect(toDecimalString(100_000n)).toBe('0.00100000');
  });

  it('소수점 아래 8자리를 그대로 지킨다', () => {
    expect(toDecimalString(523_000n)).toBe('0.00523000');
  });

  it('1보다 큰 값은 뒤에서 8자리 앞에 소수점을 넣는다', () => {
    expect(toDecimalString(8_624_000_000_000_000n)).toBe('86240000.00000000');
  });
});

describe('fromDecimalString', () => {
  it('1보다 작은 값의 소수점을 빼서 정수로 바꾼다', () => {
    expect(fromDecimalString('0.00100000')).toBe(100_000n);
  });

  it('1보다 큰 값의 소수점을 빼서 정수로 바꾼다', () => {
    expect(fromDecimalString('86240000.00000000')).toBe(8_624_000_000_000_000n);
  });
});
