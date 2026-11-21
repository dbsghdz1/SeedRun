import { BuyForm } from '@/features/market-buy';

export default function ExchangePage() {
  return (
    <div className="flex h-full gap-4">
      <div className="w-72 glass">검색창</div>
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
