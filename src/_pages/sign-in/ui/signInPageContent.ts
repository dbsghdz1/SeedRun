import type { FeatureIconName } from './FeatureIcon';

type FeatureItemContentProps = {
  icon: FeatureIconName;
  title: string;
  subtitle: string;
};

export const featureItemContent: FeatureItemContentProps[] = [
  {
    icon: 'wallet',
    title: '가입하면 가상 원화 1,000만원',
    subtitle: '처음 가입할 때 한 번 지급됩니다',
  },
  {
    icon: 'chart-candlestick',
    title: '업비트 원화 마켓 실시간 시세',
    subtitle: '전체 코인을 검색하고 시장가로 주문합니다',
  },
  {
    icon: 'trophy',
    title: '수익률로 겨루는 랭킹',
    subtitle: '총자산이 아니라 원금 대비 수익률로 매깁니다',
  },
];
