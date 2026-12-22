import { MESSAGES } from '../config/messages';
import { formatRate, formatSignedWon, formatWon } from '@/shared/lib';
import { profitColor } from '../lib/profitColor';
import type { PortfolioTotals } from '@/entities/holding';

interface PortfolioSummaryProps {
  totals: PortfolioTotals;
  cashKrw: bigint;
}
export default function PortfolioSummary({
  totals,
  cashKrw,
}: PortfolioSummaryProps) {
  return (
    <section className="glass flex flex-col xl:flex-row xl:items-center gap-6 p-6 xl:gap-8">
      <div className="flex flex-col gap-2 border-b border-line-soft pb-6 xl:border-b-0 xl:border-r xl:pb-0 xl:pr-8">
        <span className="text-sm text-text-secondary">
          {MESSAGES.totalAsset}
        </span>
        <strong className="text-3xl font-bold tabular-nums">
          {formatWon(totals.totalAsset)}
        </strong>
      </div>
      <dl className="grid flex-1 grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
        <SummaryItem label={MESSAGES.cash} value={formatWon(cashKrw)} />
        <SummaryItem
          label={MESSAGES.totalBuyAmount}
          value={formatWon(totals.totalBuyAmount)}
        />
        <SummaryItem
          label={MESSAGES.totalEvaluationAmount}
          value={formatWon(totals.totalEvaluationAmount)}
        />
        <SummaryItem
          label={MESSAGES.pnl}
          value={formatSignedWon(totals.totalPnl)}
          colorClass={profitColor(totals.totalPnl)}
        />
        <SummaryItem
          label={MESSAGES.returnRate}
          value={formatRate(totals.totalReturnRate)}
          colorClass={profitColor(totals.totalReturnRate)}
        />
      </dl>
    </section>
  );
}

function SummaryItem({
  label,
  value,
  colorClass = 'text-text-primary',
}: {
  label: string;
  value: string;
  colorClass?: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-xs text-text-secondary">{label}</dt>
      <dd
        className={`text-lg font-semibold tabular-nums whitespace-nowrap ${colorClass}`}
      >
        {value}
      </dd>
    </div>
  );
}
