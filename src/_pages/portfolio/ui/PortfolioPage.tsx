import { getMyAccount } from '@/entities/account';
import {
  calculateReturnRate,
  calculateUnrealizedPnl,
  getHoldings,
  summarizePortfolio,
} from '@/entities/holding';
import {
  getCurrentPrice,
  getKrwMarkets,
  toScaledPrice,
} from '@/entities/market';
import { sumRealizedPnl } from '@/entities/order';
import { getOrders } from '../api/getOrders';
import {
  formatRate,
  formatSignedWon,
  formatWon,
  fromDecimalString,
  toWonAmount,
} from '@/shared/lib';
import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { MESSAGES } from '../config/messages';
import { findKoreanName } from '../lib/findKoreanName';
import { profitColor } from '../lib/profitColor';
import TradeHistory from './TradeHistory';
import HoldingTable from './HoldingTable';

export default async function PortfolioPage() {
  const { userId, redirectToSignIn } = await auth();

  if (!userId) {
    redirectToSignIn({ returnBackUrl: '/portfolio' });
  }
  const account = await getMyAccount();
  if (!account) {
    redirect('/sign-in');
  }
  const holdings = await getHoldings(String(userId));
  const krwMarkets = await getKrwMarkets();
  const listedMarkets = holdings
    .map((holding) => holding.market)
    .filter((market) => krwMarkets.some((item) => item.market === market));
  const prices =
    listedMarkets.length === 0
      ? []
      : await getCurrentPrice(listedMarkets.join(','));
  const rows = holdings
    .map((holding) => {
      const ticker = prices.find((price) => price.market === holding.market);
      if (!ticker) return null;
      const quantity = fromDecimalString(holding.quantity);
      const avgBuyPrice = fromDecimalString(holding.avgBuyPrice);
      const currentPrice = toScaledPrice(ticker.trade_price);

      const evaluationAmount = toWonAmount(quantity, currentPrice);
      const buyAmount = toWonAmount(quantity, avgBuyPrice);
      const pnl = calculateUnrealizedPnl({
        quantity,
        avgBuyPrice,
        currentPrice,
      });
      const returnRate = calculateReturnRate({ pnl, buyAmount });
      const koreanName = findKoreanName(krwMarkets, holding.market);
      return {
        market: holding.market,
        koreanName,
        quantity,
        avgBuyPrice,
        currentPrice,
        evaluationAmount,
        buyAmount,
        pnl,
        returnRate,
      };
    })
    .filter((row) => row !== null);

  const {
    totalBuyAmount,
    totalEvaluationAmount,
    totalPnl,
    totalReturnRate,
    totalAsset,
  } = summarizePortfolio({ cashKrw: account.cashKrw, holdings: rows });

  const orders = await getOrders(String(userId));
  const realizedPnl = sumRealizedPnl(orders);
  const orderRows = orders.map((order) => ({
    ...order,
    koreanName: findKoreanName(krwMarkets, order.market),
    quantity: fromDecimalString(order.quantity),
    price: fromDecimalString(order.price),
  }));
  return (
    <div className="flex flex-col gap-4">
      <section className="glass flex flex-col xl:flex-row xl:items-center gap-6 p-6 xl:gap-8">
        <div className="flex flex-col gap-2 border-b border-line-soft pb-6 xl:border-b-0 xl:border-r xl:pb-0 xl:pr-8">
          <span className="text-sm text-text-secondary">
            {MESSAGES.totalAsset}
          </span>
          <strong className="text-3xl font-bold tabular-nums">
            {formatWon(totalAsset)}
          </strong>
        </div>
        <dl className="grid flex-1 grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
          <SummaryItem
            label={MESSAGES.cash}
            value={formatWon(account.cashKrw)}
          />
          <SummaryItem
            label={MESSAGES.totalBuyAmount}
            value={formatWon(totalBuyAmount)}
          />
          <SummaryItem
            label={MESSAGES.totalEvaluationAmount}
            value={formatWon(totalEvaluationAmount)}
          />
          <SummaryItem
            label={MESSAGES.pnl}
            value={formatSignedWon(totalPnl)}
            colorClass={profitColor(totalPnl)}
          />
          <SummaryItem
            label={MESSAGES.returnRate}
            value={formatRate(totalReturnRate)}
            colorClass={profitColor(totalReturnRate)}
          />
        </dl>
      </section>
      <HoldingTable rows={rows} />
      <TradeHistory orders={orderRows} realizedPnl={realizedPnl} />
    </div>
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
