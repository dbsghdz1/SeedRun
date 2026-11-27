import { getMyAccount } from '@/entities/account';
import {
  calculateReturnRate,
  calculateUnrealizedPnl,
  getHoldings,
} from '@/entities/holding';
import { getCurrentPrice, toScaledPrice } from '@/entities/market';
import { fromDecimalString } from '@/shared/lib/decimal';
import { toWonAmount } from '@/shared/lib/toWonAmount';
import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';

export default async function PortfolioPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect('/sign-in');
  }
  const account = await getMyAccount();
  if (!account) {
    return redirect('/sign-in');
  }
  const holdings = await getHoldings(String(userId));

  if (holdings.length === 0) return <div>보유한 코인이 없습니다</div>;
  const holdingMarkets = holdings.map((holding) => holding.market).join(',');
  const prices = await getCurrentPrice(holdingMarkets);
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
      return {
        market: holding.market,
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

  const totalBuyAmount = rows.reduce((sum, row) => sum + row.buyAmount, 0n);
  const totalEvaluationAmount = rows.reduce(
    (sum, row) => sum + row.evaluationAmount,
    0n,
  );
  const totalPnl = totalEvaluationAmount - totalBuyAmount;
  const totalReturnRate = calculateReturnRate({
    pnl: totalPnl,
    buyAmount: totalBuyAmount,
  });
  console.log(rows);

  const totalAsset = account.cashKrw + totalEvaluationAmount;
  return <div>내 자산</div>;
}
