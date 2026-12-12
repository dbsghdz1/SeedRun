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
  toPairLabel,
  toScaledPrice,
} from '@/entities/market';
import { sumRealizedPnl } from '@/entities/order';
import { getOrders } from '../api/getOrders';
import { fromDecimalString, toDecimalString } from '@/shared/lib/decimal';
import {
  formatPrice,
  formatRate,
  formatSignedWon,
  formatWon,
} from '@/shared/lib/format';
import { toWonAmount } from '@/shared/lib/toWonAmount';
import { auth } from '@clerk/nextjs/server';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { MESSAGES } from '../config/messages';
import { findKoreanName } from '../lib/findKoreanName';
import { profitColor } from '../lib/profitColor';
import TradeHistory from './TradeHistory';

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
