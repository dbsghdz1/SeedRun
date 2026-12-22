import { MESSAGES } from '../config/messages';
import { toPairLabel } from '@/entities/market';
import {
  formatPrice,
  formatRate,
  formatSignedWon,
  formatWon,
  toDecimalString,
} from '@/shared/lib';
import { profitColor } from '../lib/profitColor';
import Link from 'next/link';
import React from 'react';

interface HoldingRow {
  market: string;
  koreanName: string;
  quantity: bigint;
  avgBuyPrice: bigint;
  currentPrice: bigint;
  evaluationAmount: bigint;
  pnl: bigint;
  returnRate: bigint;
}

interface HoldingsTableProps {
  rows: HoldingRow[];
}

export default function HoldingTable({
  rows,
}: HoldingsTableProps): React.JSX.Element {
  return (
    <section className="glass p-6">
      <h2 className="mb-4 flex items-baseline gap-2 text-lg font-semibold">
        {MESSAGES.holdings}
        <span className="text-sm font-normal text-text-tertiary">
          {rows.length}
          {MESSAGES.holdingCountUnit}
        </span>
      </h2>

      {rows.length === 0 ? (
        <p className="py-10 text-center text-text-secondary">
          {MESSAGES.noHoldings}
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm tabular-nums whitespace-nowrap">
            <thead className="text-text-tertiary">
              <tr className="border-b border-line-soft">
                <th className="py-3 text-left font-normal">
                  {MESSAGES.columnCoin}
                </th>
                <th className="hidden py-3 text-right font-normal md:table-cell">
                  {MESSAGES.columnQuantity}
                </th>
                <th className="hidden py-3 text-right font-normal lg:table-cell">
                  {MESSAGES.columnAvgBuyPrice}
                </th>
                <th className="hidden py-3 text-right font-normal lg:table-cell">
                  {MESSAGES.columnCurrentPrice}
                </th>
                <th className="py-3 text-right font-normal">
                  {MESSAGES.columnEvaluationAmount}
                </th>
                <th className="py-3 text-right font-normal">
                  {MESSAGES.columnPnl}
                </th>
                <th className="hidden py-3 lg:table-cell">
                  <span className="sr-only">{MESSAGES.columnTrade}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.market} className="border-b border-line-soft">
                  <td className="py-4">
                    <div className="font-medium">{row.koreanName}</div>
                    <div className="text-xs text-text-tertiary">
                      {toPairLabel(row.market)}
                    </div>
                    <div className="text-xs text-text-tertiary lg:hidden">
                      {MESSAGES.avgPriceShort} {formatPrice(row.avgBuyPrice)}
                    </div>
                  </td>
                  <td className="hidden py-4 text-right md:table-cell">
                    {toDecimalString(row.quantity)}
                  </td>
                  <td className="hidden py-4 text-right lg:table-cell">
                    {formatPrice(row.avgBuyPrice)}
                  </td>
                  <td className="hidden py-4 text-right lg:table-cell">
                    {formatPrice(row.currentPrice)}
                  </td>
                  <td className="py-4 text-right font-medium">
                    {formatWon(row.evaluationAmount)}
                  </td>
                  <td className="py-4 text-right">
                    <div className={profitColor(row.pnl)}>
                      {formatSignedWon(row.pnl)}
                    </div>
                    <div className={`text-xs ${profitColor(row.returnRate)}`}>
                      {formatRate(row.returnRate)}
                    </div>
                  </td>
                  <td className="hidden py-4 pl-6 text-right lg:table-cell">
                    <Link
                      href={`/?market=${row.market}`}
                      className="rounded-control border border-line px-3 py-1.5 text-text-secondary hover:text-text-primary"
                    >
                      {MESSAGES.trade}
                    </Link>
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
