import type { KrwMarketData } from '@/entities/market';
import { toPairLabel } from '@/entities/market';
import { fromDecimalString, toDecimalString } from '@/shared/lib/decimal';
import { formatPrice, formatSignedWon, formatWon } from '@/shared/lib/format';
import { MESSAGES } from '../config/messages';
import { profitColor } from '../lib/profitColor';

interface TradeHistoryOrder {
  id: string;
  market: string;
  side: 'BUY' | 'SELL';
  quantity: string;
  price: string;
  amount: bigint;
  realizedPnl: bigint | null;
  createdAt: Date;
}

interface TradeHistoryProps {
  orders: TradeHistoryOrder[];
  realizedPnl: bigint;
  krwMarkets: KrwMarketData[];
}

const SIDE_STYLE = {
  BUY: { label: MESSAGES.sideBuy, className: 'text-rise' },
  SELL: { label: MESSAGES.sideSell, className: 'text-fall' },
} as const;

const ORDER_TIME_FORMAT = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

function formatOrderTime(date: Date) {
  return ORDER_TIME_FORMAT.format(date);
}

export default function TradeHistory({
  orders,
  realizedPnl,
  krwMarkets,
}: TradeHistoryProps) {
  return (
    <section className="glass p-6">
      <h2 className="mb-4 flex items-baseline gap-2 text-lg font-semibold">
        {MESSAGES.tradeHistory}
        <span className="text-sm font-normal text-text-tertiary">
          {MESSAGES.realizedPnlTotal}
        </span>
        <span className={`text-sm font-normal ${profitColor(realizedPnl)}`}>
          {formatSignedWon(realizedPnl)}
        </span>
      </h2>

      {orders.length === 0 ? (
        <p className="py-10 text-center text-text-secondary">
          {MESSAGES.noOrders}
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm tabular-nums whitespace-nowrap">
            <thead className="text-text-tertiary">
              <tr className="border-b border-line-soft">
                <th className="py-3 text-left font-normal">
                  {MESSAGES.columnTime}
                </th>
                <th className="py-3 text-left font-normal">
                  {MESSAGES.columnCoin}
                </th>
                <th className="py-3 text-left font-normal">
                  {MESSAGES.columnSide}
                </th>
                <th className="hidden py-3 text-right font-normal md:table-cell">
                  {MESSAGES.columnQuantity}
                </th>
                <th className="hidden py-3 text-right font-normal lg:table-cell">
                  {MESSAGES.columnOrderPrice}
                </th>
                <th className="py-3 text-right font-normal">
                  {MESSAGES.columnOrderAmount}
                </th>
                <th className="py-3 text-right font-normal">
                  {MESSAGES.columnRealizedPnl}
                </th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="border-b border-line-soft">
                  <td className="py-4 text-text-secondary">
                    {formatOrderTime(order.createdAt)}
                  </td>
                  <td className="py-4">
                    <div className="font-medium">
                      {krwMarkets.find((item) => item.market === order.market)
                        ?.korean_name ?? order.market}
                    </div>
                    <div className="text-xs text-text-tertiary">
                      {toPairLabel(order.market)}
                    </div>
                  </td>
                  <td className={`py-4 ${SIDE_STYLE[order.side].className}`}>
                    {SIDE_STYLE[order.side].label}
                  </td>
                  <td className="hidden py-4 text-right md:table-cell">
                    {toDecimalString(fromDecimalString(order.quantity))}
                  </td>
                  <td className="hidden py-4 text-right lg:table-cell">
                    {formatPrice(fromDecimalString(order.price))}
                  </td>
                  <td className="py-4 text-right">{formatWon(order.amount)}</td>
                  <td className="py-4 text-right">
                    {order.realizedPnl === null ? (
                      <span className="text-text-tertiary">-</span>
                    ) : (
                      <span className={profitColor(order.realizedPnl)}>
                        {formatSignedWon(order.realizedPnl)}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
