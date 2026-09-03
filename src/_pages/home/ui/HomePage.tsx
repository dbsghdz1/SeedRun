import { TopNav } from '@/widgets/header';
import { IndexStrip } from '@/widgets/index-strip';
import { LiveMarketCard } from '@/widgets/market-board';
import { ScheduleCard } from '@/widgets/schedule-card';
import { InvestorTrendCard } from '@/widgets/investor-trend';
import { TrendingIndustryStrip } from '@/widgets/trending-industry';
import { AccountSummaryCard } from '@/widgets/account-summary';
import { WatchlistCard } from '@/widgets/watchlist';
import { DiaryDigestCard } from '@/widgets/diary-digest';
import { getOrCreateAccount } from '@/entities/account';
import { buy } from '@/features/buy-coin';

export default async function HomePage() {
  const result = await buy('KRW-BTC', '0.0001');
  console.log(result);
  await getOrCreateAccount();
  return (
    <main className="min-h-screen">
      <div className="mx-auto min-h-screen max-w-[1280px] px-16 py-4">
        <TopNav />

        <section className="mt-10 flex items-start justify-between gap-10">
          <div>
            <h1 className="text-[28px] font-bold leading-10 text-text-primary">
              투자를 더 쉽게 기록하고 판단하세요
            </h1>

            <p className="mt-1 text-sm leading-[22px] text-text-secondary">
              MyCryptoDiary는 암호화폐 투자 기록을 쉽고 빠르게 작성하고, 기록을
              기반으로 투자 판단을 내릴 수 있도록 도와주는 서비스입니다.
            </p>
          </div>

          <IndexStrip />
        </section>

        <section className="mt-5 grid grid-cols-[330px_354px_1fr] gap-4">
          <AccountSummaryCard />
          <WatchlistCard />
          <DiaryDigestCard />
        </section>

        <section className="mt-5 grid grid-cols-[1fr_368px] gap-4">
          <LiveMarketCard />
          <div className="flex flex-col gap-4">
            <ScheduleCard />
            <InvestorTrendCard />
          </div>
        </section>
        <div>
          <TrendingIndustryStrip />
        </div>
      </div>
    </main>
  );
}
