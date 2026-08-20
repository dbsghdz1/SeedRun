import { getCoins, pairOf } from '@/entities/coin';
import { formatKRW, formatPercent } from '@/shared/lib';
import { GlassCard } from '@/shared/ui';
import { WATCHLIST_MARKET } from '../config/markets';

export default async function WatchlistCard() {
  const coins = await getCoins([WATCHLIST_MARKET]).catch(() => null);
  if (!coins) return <GlassCard>데이터를 불러오지 못했습니다..</GlassCard>;

  const [coin] = coins;
  if (!coin) return <GlassCard>표시할 종목이 없습니다.</GlassCard>;
  const isFalling = coin.changeRate < 0;
  const trend = isFalling
    ? { text: 'text-fall', fill: 'bg-fall/15', line: 'border-fall' }
    : { text: 'text-rise', fill: 'bg-rise/15', line: 'border-rise' };

  return (
    <GlassCard>
      <h2 className="text-base font-bold text-text-primary">관심 종목</h2>

      <div className="mt-2 flex items-start justify-between">
        <div>
          <p className="text-[22px] font-bold leading-[30px] text-text-primary">
            {coin.koreanName}
          </p>
          <p className="text-xs text-text-tertiary">{pairOf(coin.market)}</p>
        </div>

        <div className="text-right">
          <p className="text-[22px] font-bold leading-[30px] text-text-primary">
            {formatKRW(coin.price)}
          </p>
          <p className={`text-sm font-bold ${trend.text}`}>
            {formatPercent(coin.changeRate)}
          </p>
        </div>
      </div>

      <div className={`mt-2 h-9 rounded-xl ${trend.fill}`}>
        <div className={`h-full rounded-xl border-b-2 ${trend.line}`} />
      </div>
    </GlassCard>
  );
}
