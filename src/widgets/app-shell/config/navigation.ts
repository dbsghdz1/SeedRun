import type { IconName } from '@/shared/ui/icon';

export type NavItem = {
  href: string;
  label: string;
  description: string;
  icon: IconName;
  ready: boolean;
};

export const NAV_ITEMS: NavItem[] = [
  {
    href: '/dashboard',
    label: '대시보드',
    description: '내 투자 현황을 한눈에',
    icon: 'layout-grid',
    ready: false,
  },
  {
    href: '/',
    label: '거래소',
    description: '원화 마켓 시세와 시장가 주문',
    icon: 'chart-candlestick',
    ready: true,
  },
  {
    href: '/portfolio',
    label: '내 자산',
    description: '보유 코인과 매매 내역',
    icon: 'wallet',
    ready: true,
  },
  {
    href: '/ranking',
    label: '랭킹',
    description: '총자산 수익률 기준 순위',
    icon: 'trophy',
    ready: false,
  },
];
