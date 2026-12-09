import { MESSAGES } from '../config/messages';
import type { FeatureIconName } from './FeatureIcon';

type FeatureItemContentProps = {
  icon: FeatureIconName;
  title: string;
  subtitle: string;
};

export const featureItemContent: FeatureItemContentProps[] = [
  {
    icon: 'wallet',
    title: MESSAGES.features.wallet.title,
    subtitle: MESSAGES.features.wallet.subtitle,
  },
  {
    icon: 'chart-candlestick',
    title: MESSAGES.features.chart.title,
    subtitle: MESSAGES.features.chart.subtitle,
  },
  {
    icon: 'trophy',
    title: MESSAGES.features.ranking.title,
    subtitle: MESSAGES.features.ranking.subtitle,
  },
];
