export function formatKRW(price: bigint): string {
  return price.toLocaleString('ko-KR') + '원';
}

export function formatPercent(rate: number): string {
  const sign = rate >= 0 ? '+' : '';
  return sign + (rate * 100).toFixed(2).toString() + '%';
}

export function formatTradeVolume(amount: number): string {
  if (amount >= 1e12) {
    return (amount / 1e12).toFixed(1) + '조';
  }

  if (amount >= 1e8) {
    return (amount / 1e8).toFixed(1) + '억';
  }

  return formatKRW(BigInt(Math.floor(amount)));
}
