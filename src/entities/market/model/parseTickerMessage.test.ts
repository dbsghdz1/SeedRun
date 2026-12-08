import { describe, it, expect } from 'vitest';
import { parseTickerMessage } from './parseTickerMessage';

describe('parseTickerMessage', () => {
  it('업비트 메시지를 Ticker로 바꾼다.', () => {
    const message = JSON.stringify({
      type: 'ticker',
      code: 'KRW-GEOD',
      opening_price: 271,
      trade_price: 262,
      change: 'FALL',
      signed_change_rate: -0.0402930403,
      signed_change_price: -11,
      high_price: 274,
      low_price: 257,
      acc_trade_price_24h: 377413723.36455786,
    });

    expect(parseTickerMessage(message)).toEqual({
      market: 'KRW-GEOD',
      trade_price: 262,
      change: 'FALL',
      signed_change_rate: -0.0402930403,
      signed_change_price: -11,
      high_price: 274,
      low_price: 257,
      acc_trade_price_24h: 377413723.36455786,
    });
  });

  it('trade_price가 null이면 null을 돌려준다.', () => {
    const message = JSON.stringify({
      code: 'KRW-STRK',
      trade_price: null,
      change: 'EVEN',
      signed_change_rate: 0,
      signed_change_price: 0,
      high_price: 0,
      low_price: 0,
      acc_trade_price_24h: 0,
    });

    expect(parseTickerMessage(message)).toBe(null);
  });

  it('JSON이 아닌 메시지면 null을 돌려준다.', () => {
    expect(parseTickerMessage('abc')).toBe(null);
  });

  it('필드가 빠진 메시지면 null을 돌려준다.', () => {
    expect(parseTickerMessage('{}')).equal(null);
  });
});
