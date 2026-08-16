import { GlassCard } from '@/shared/ui';

export default function AccountSummaryCard() {
  return (
    <GlassCard>
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-text-primary">내 계좌</h2>

        <span className="rounded-full bg-accent-dim px-4 py-1.5 text-xs font-bold text-accent-soft">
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
  );
}
