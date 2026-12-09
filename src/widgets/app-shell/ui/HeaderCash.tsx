import { getMyAccount } from '@/entities/account';
import { formatWon } from '@/shared/lib/format';
import { Icon } from '@/shared/ui/icon';
import { MESSAGES } from '../config/messages';

export default async function HeaderCash() {
  const account = await getMyAccount();

  if (!account) {
    return null;
  }

  return (
    <div className="glass-pill flex h-10 items-center gap-2 px-4 text-sm whitespace-nowrap">
      <Icon name="wallet" className="size-4 text-text-tertiary" />
      <span className="text-text-tertiary sr-only md:not-sr-only">
        {MESSAGES.cash}
      </span>
      <span className="font-semibold tabular-nums">
        {formatWon(account.cashKrw)}
      </span>
    </div>
  );
}
