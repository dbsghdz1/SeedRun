import { GlassCard } from '@/shared/ui';

export default function WatchlistCard() {
  return (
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
  );
}
