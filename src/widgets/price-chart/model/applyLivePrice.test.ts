import { describe, it, expect } from 'vitest';
import { applyLivePrice } from './applyLivePrice';

const FIRST = { candle_date_time_kst: '2026-12-10T13:40:00', trade_price: 100 };
const SECOND = {
  candle_date_time_kst: '2026-12-10T13:50:00',
  trade_price: 110,
};
const LAST = { candle_date_time_kst: '2026-12-10T14:00:00', trade_price: 120 };

describe('applyLivePrice', () => {
  it('마지막 캔들의 가격만 실시간 가격으로 바꾼다', () => {
    const result = applyLivePrice([FIRST, SECOND, LAST], 125);

    expect(result).toEqual([
      { candle_date_time_kst: '2026-12-10T13:40:00', trade_price: 100 },
      { candle_date_time_kst: '2026-12-10T13:50:00', trade_price: 110 },
      { candle_date_time_kst: '2026-12-10T14:00:00', trade_price: 125 },
    ]);
  });

  it('원래 배열과 마지막 캔들 객체는 바꾸지 않는다', () => {
    const candles = [FIRST, SECOND, LAST];

    const result = applyLivePrice(candles, 125);

    expect(result).not.toBe(candles);
    expect(candles[2]).toBe(LAST);
    expect(LAST.trade_price).toBe(120);
  });

  it('캔들이 하나뿐이어도 그 캔들의 가격을 바꾼다', () => {
    expect(applyLivePrice([LAST], 90)).toEqual([
      { candle_date_time_kst: '2026-12-10T14:00:00', trade_price: 90 },
    ]);
  });
});
