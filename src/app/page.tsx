import Link from 'next/link';
import TopNav from '@/components/layout/TopNav';
import IndexStrip from '@/components/home/IndexStrip';
import GlassCard from '@/components/ui/GlassCard';
import LiveMarketCard from '@/components/home/LiveMarketCard';
import ScheduleCard from '@/components/home/ScheduleCard';
import InvestorTrendCard from '@/components/home/InvestorTrendCard';
import TrendingIndustryStrip from '@/components/home/TrendingIndustryStrip';

export default function HomePage() {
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
          <GlassCard>
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-text-primary">내 계좌</h2>

              <span className="rounded-full bg-[#16355c] px-4 py-1.5 text-xs font-bold text-[#8cc2ff]">
                실시간
              </span>
            </div>

            <p className="mt-2 text-[26px] font-bold leading-8 text-text-primary">
              1,381,000원
            </p>

            <p className="text-[15px] font-bold text-fall">-1,234원 (-5.43%)</p>

            <div className="mt-2 flex items-center justify-between gap-3">
              <p className="min-w-0 text-xs text-text-tertiary">
                연동 거래소 3곳 · 12분 전
              </p>
              <button className="shrink-0 rounded-full bg-accent px-4 py-1.5 text-xs font-bold text-text-primary">
                계좌 보기
              </button>
            </div>
          </GlassCard>

          <GlassCard>
            <h2 className="text-base font-bold text-text-primary">관심 종목</h2>

            <div className="mt-2 flex items-start justify-between">
              <div>
                <p className="text-[22px] font-bold leading-[30px] text-text-primary">
                  비트코인
                </p>
                <p className="text-xs text-text-tertiary">BTC/KRW</p>
              </div>

              <div className="text-right">
                <p className="text-[22px] font-bold leading-[30px] text-text-primary">
                  92,481,000원
                </p>
                <p className="text-sm font-bold text-rise">+2.43%</p>
              </div>
            </div>

            <div className="mt-2 h-9 rounded-xl bg-rise/15">
              <div className="h-full rounded-xl border-b-2 border-rise" />
            </div>
          </GlassCard>

          <GlassCard>
            <h2 className="text-base font-bold text-text-primary">
              오늘의 기록
            </h2>

            <div className="mt-2 flex h-[30px] items-center justify-between">
              <p className="text-sm text-text-secondary">
                매수 이유가 명확한 거래
              </p>
              <p className="text-[30px] font-bold text-accent">3건</p>
            </div>

            <div className="mt-2 border-t border-line-soft" />

            <div className="mt-1 text-[13px]">
              <div className="flex h-[18px] items-center justify-between">
                <p className="text-text-secondary">
                  <span className="mr-2 text-rise">●</span>
                  손절 원칙 준수
                </p>
                <p className="font-bold text-rise">86%</p>
              </div>

              <div className="flex h-[18px] items-center justify-between">
                <p className="text-text-secondary">
                  <span className="mr-2 text-warn">●</span>
                  감정 매매 경고
                </p>
                <p className="font-bold text-warn">1회</p>
              </div>

              <div className="flex h-[18px] items-center justify-between">
                <p className="text-text-secondary">
                  <span className="mr-2 text-accent">●</span>
                  복기 완료
                </p>
                <p className="font-bold text-accent">7개</p>
              </div>
            </div>
          </GlassCard>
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
