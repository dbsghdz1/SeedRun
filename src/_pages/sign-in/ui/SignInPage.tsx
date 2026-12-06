import { featureItemContent } from './signInPageContent';
import FeatureIcon from './FeatureIcon';
import type { FeatureIconName } from './FeatureIcon';
import { SignIn } from '@clerk/nextjs';
import { APP_NAME } from '@/shared/config';
import Link from 'next/link';

export default function SignInPage() {
  return (
    <div className="flex flex-col lg:flex-row lg:min-h-screen justify-center h-full">
      <div className="flex flex-col flex-1 justify-between p-4 lg:p-16 break-keep">
        <div className="font-bold text-xl text-text-primary">{APP_NAME}</div>
        <div className="flex flex-col gap-10">
          <div className="flex-col flex gap-4">
            <div className="font-bold text-5xl text-text-primary">
              가상 1,000만원으로
              <br />
              시작하는 모의투자
            </div>
            <div className="text-text-secondary text-base">
              실시간 업비트 시세로 사고팔고, 수익률로 순위를 겨뤄보세요.
            </div>
          </div>
          <div className="flex flex-col gap-4">
            {featureItemContent.map((item) => (
              <div key={item.title} className="flex">
                <FeatureItem
                  icon={item.icon}
                  title={item.title}
                  subtitle={item.subtitle}
                />
              </div>
            ))}
          </div>
        </div>
        <div className="text-text-tertiary">
          실제 자산이 아닌 가상 원화로만 거래하며 현금으로 바꿀 수 없습니다.
        </div>
      </div>
      <div className="w-full lg:w-140 flex flex-col gap-4 items-center justify-center py-10 lg:py-0 lg:bg-surface-deep border-line-soft border-t lg:border-t-0 lg:border-l">
        <SignIn withSignUp />
        <Link
          href="/"
          className="rounded-control border border-line px-4 py-2 text-sm text-text-secondary hover:text-text-primary"
        >
          로그인 없이 거래소 둘러보기
        </Link>
      </div>
    </div>
  );
}

function FeatureItem({
  icon,
  title,
  subtitle,
}: {
  icon: FeatureIconName;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="flex gap-3.5 items-center">
      <FeatureIcon name={icon} />
      <div className="flex-col flex">
        <div className="text-text-primary font-semibold text-base">{title}</div>
        <div className="text-text-tertiary">{subtitle}</div>
      </div>
    </div>
  );
}
