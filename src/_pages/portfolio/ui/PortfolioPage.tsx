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
import { fromDecimalString, toWonAmount } from '@/shared/lib';
import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { findKoreanName } from '../lib/findKoreanName';
import TradeHistory from './TradeHistory';
import HoldingTable from './HoldingTable';
import PortfolioSummary from './PortfolioSummary';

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

  const totals = summarizePortfolio({
    cashKrw: account.cashKrw,
    holdings: rows,
  });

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
      <PortfolioSummary totals={totals} cashKrw={account.cashKrw} />
      <HoldingTable rows={rows} />
      <TradeHistory orders={orderRows} realizedPnl={realizedPnl} />
    </div>
  );
}
