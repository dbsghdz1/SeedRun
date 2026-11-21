import { BuyForm } from '@/features/market-buy';
import { getKrwMarkets } from '@/entities/market';
import { MarketList } from '@/widgets/market-list';

export default async function ExchangePage() {
  const krwMarkets = await getKrwMarkets();
  return (
    <div className="flex h-full gap-4">
      <div className="w-72 overflow-y-auto glass scrollbar-none">
        <MarketList markets={krwMarkets} />
      </div>
      <div className="flex flex-1 flex-col gap-4">
        <div className="glass p-6">비트코인</div>
        <div className="flex-1 glass p-6">가격그래프</div>
      </div>
      <div className="w-80 glass self-start p-6">
        <BuyForm />
      </div>
    </div>
  );
}
