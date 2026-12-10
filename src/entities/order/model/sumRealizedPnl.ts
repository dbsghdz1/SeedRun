interface WithRealizedPnl {
  realizedPnl: bigint | null;
}

export function sumRealizedPnl(orders: WithRealizedPnl[]): bigint {
  const sumRealizedPnl = orders.reduce(
    (sum, order) => sum + (order.realizedPnl ?? 0n),
    0n,
  );
  return sumRealizedPnl;
}
