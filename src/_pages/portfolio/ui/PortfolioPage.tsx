import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { getHoldings } from '@/entities/holding';
import { getCurrentPrice } from '@/entities/market';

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
        return (
          <div key={holding.market}>
            <div>{holding.avgBuyPrice}</div>
            <div>{holding.quantity}</div>
            <div>{holding.market}</div>
            <div>{ticker?.trade_price}</div>
          </div>
        );
      })}
    </div>
  );
}
