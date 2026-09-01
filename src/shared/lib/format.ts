export function formatKRW(price: bigint): string {
  return price.toLocaleString('ko-KR') + '원';
}

export function formatPercent(rate: number): string {
  const sign = rate >= 0 ? '+' : '';
  return sign + (rate * 100).toFixed(2).toString() + '%';
}

export function formatTradeVolume(amount: bigint): string {
  if (amount >= 1_000_000_000_000n) {
    return amount / 1_000_000_000_000n + '조';
  }

  if (amount >= 100_000_000n) {
    const value = amount / 10_000_000n;

    return value / 10n + '.' + (value % 10n) + '억';
  }

  return formatKRW(amount);
}
