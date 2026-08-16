import { GlassCard } from '@/shared/ui';

export default function DiaryDigestCard() {
  return (
    <GlassCard>
      <h2 className="text-base font-bold text-text-primary">오늘의 기록</h2>

      <div className="mt-2 flex h-[30px] items-center justify-between">
        <p className="text-sm text-text-secondary">매수 이유가 명확한 거래</p>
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
  );
}
