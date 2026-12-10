// 등락 색은 한국 관례: 이익은 rise(빨강), 손해는 fall(파랑)
export function profitColor(value: bigint) {
  if (value > 0n) return 'text-rise';
  if (value < 0n) return 'text-fall';
  return 'text-text-primary';
}
