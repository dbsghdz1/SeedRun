import type { IconName } from '@/shared/ui/icon';
import { MESSAGES } from './messages';

export type NavItem = {
  href: string;
  label: string;
  description: string;
  icon: IconName;
  ready: boolean;
};

export const NAV_ITEMS: NavItem[] = [
  {
    href: '/',
    label: MESSAGES.nav.exchange.label,
    description: MESSAGES.nav.exchange.description,
    icon: 'chart-candlestick',
    ready: true,
  },
  {
    href: '/portfolio',
    label: MESSAGES.nav.portfolio.label,
    description: MESSAGES.nav.portfolio.description,
    icon: 'wallet',
    ready: true,
  },
  {
    href: '/ranking',
    label: MESSAGES.nav.ranking.label,
    description: MESSAGES.nav.ranking.description,
    icon: 'trophy',
    ready: false,
  },
];
