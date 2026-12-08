export function toPairLabel(market: string): string {
  const [quote, base] = market.split('-');
  return `${base}/${quote}`;
}
