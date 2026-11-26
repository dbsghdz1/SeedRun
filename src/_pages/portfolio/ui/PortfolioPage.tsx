import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import {
  calculateReturnRate,
  calculateUnrealizedPnl,
  getHoldings,
} from '@/entities/holding';
import { getCurrentPrice, toScaledPrice } from '@/entities/market';
import { fromDecimalString } from '@/shared/lib/decimal';
import { toWonAmount } from '@/shared/lib/toWonAmount';

export default async function PortfolioPage() {
  const { userId } = await auth();
  if (!userId) {
    redirect('/sign-in');
  }

  const holdings = await getHoldings(String(userId));

  if (holdings.length === 0) {
    return <div>보유한 코인이 없습니다</div>;
  }

  const holdingMarket = holdings
    .map((holding) => {
      return holding.market;
    })
    .join(',');

  const prices = await getCurrentPrice(holdingMarket);

  return (
    <div>
      자산
      {holdings.map((holding) => {
        const ticker = prices.find((price) => price.market === holding.market);
        if (!ticker) {
          return (
            <div key={holding.market}>
              <div>{holding.market}</div>
              <div>-</div>
            </div>
          );
        }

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

        return (
          <div key={holding.market}>
            <div>{holding.market}</div>
            <div>{holding.quantity}</div>
            <div>{holding.avgBuyPrice}</div>
            <div>{ticker.trade_price}</div>
            <div>{evaluationAmount}</div>
            <div>{pnl}</div>
            <div>{returnRate}</div>
          </div>
        );
      })}
    </div>
  );
}
