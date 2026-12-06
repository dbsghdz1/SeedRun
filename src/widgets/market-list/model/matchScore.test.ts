import { describe, it, expect } from 'vitest';
import { matchScore } from './matchScore';

const BITCOIN = {
  market: 'KRW-BTC',
  korean_name: '비트코인',
  english_name: 'Bitcoin',
};
const ARBITRUM = {
  market: 'KRW-ARB',
  korean_name: '아비트럼',
  english_name: 'Arbitrum',
};
const TETHER = {
  market: 'KRW-USDT',
  korean_name: '테더',
  english_name: 'Tether',
};

describe('matchScore', () => {
  it('심볼이 검색어와 똑같으면 1', () => {
    expect(matchScore(BITCOIN, 'btc')).toBe(1);
  });

  it('대문자로 쳐도 심볼이 똑같으면 1', () => {
    expect(matchScore(BITCOIN, 'BTC')).toBe(1);
  });

  it('한글 이름이 검색어로 시작하면 2', () => {
    expect(matchScore(BITCOIN, '비트')).toBe(2);
  });

  it('이름 가운데에 들어 있기만 하면 3', () => {
    expect(matchScore(ARBITRUM, '비트')).toBe(3);
  });

  it('영어 이름 가운데에 들어 있으면 3 (Tether의 eth)', () => {
    expect(matchScore(TETHER, 'eth')).toBe(3);
  });

  it('마켓 코드 앞부분(krw)으로는 걸리지 않는다', () => {
    expect(matchScore(BITCOIN, 'krw')).toBeNull();
  });
});
