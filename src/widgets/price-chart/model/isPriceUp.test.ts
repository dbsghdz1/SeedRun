import { describe, it, expect } from 'vitest';
import { isPriceUp } from './isPriceUp';

const FIRST = { candle_date_time_kst: '2026-12-10T13:40:00', trade_price: 100 };
const LAST = { candle_date_time_kst: '2026-12-10T14:00:00', trade_price: 120 };

describe('isPriceUp', () => {
  it('실시간 가격이 첫 캔들보다 높으면 상승이다', () => {
    expect(isPriceUp([FIRST, LAST], 101)).toBe(true);
  });

  it('실시간 가격이 첫 캔들과 같으면 상승으로 본다', () => {
    expect(isPriceUp([FIRST, LAST], 100)).toBe(true);
  });

  it('실시간 가격이 첫 캔들보다 낮으면 하락이다', () => {
    expect(isPriceUp([FIRST, LAST], 99)).toBe(false);
  });

  it('캔들이 하나뿐이면 그 캔들의 원래 가격과 비교한다', () => {
    expect(isPriceUp([LAST], 90)).toBe(false);
  });
});
