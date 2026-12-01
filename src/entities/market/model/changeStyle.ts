import type { PriceChange } from '../api/getCurrentPrice';

// 등락 색은 한국 관례: 오르면 rise(빨강), 내리면 fall(파랑)
export const CHANGE_TEXT_CLASS: Record<PriceChange, string> = {
  RISE: 'text-rise',
  FALL: 'text-fall',
  EVEN: 'text-text-primary',
};

export const CHANGE_BADGE_CLASS: Record<PriceChange, string> = {
  RISE: 'bg-rise/15 text-rise',
  FALL: 'bg-fall/15 text-fall',
  EVEN: 'bg-line-soft text-text-primary',
};
