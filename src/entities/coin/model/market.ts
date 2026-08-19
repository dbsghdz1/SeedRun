export function symbolOf(market: string): string {
  return market.split('-')[1];
}

export function pairOf(market: string): string {
  return market.split('-')[1] + '/' + market.split('-')[0];
}
