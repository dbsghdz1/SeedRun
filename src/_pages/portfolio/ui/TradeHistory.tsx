import { formatSignedWon } from '@/shared/lib/format';
import { MESSAGES } from '../config/messages';
import { profitColor } from '../lib/profitColor';

interface TradeHistoryProps {
  realizedPnl: bigint;
}

export default function TradeHistory({ realizedPnl }: TradeHistoryProps) {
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
    </section>
  );
}
