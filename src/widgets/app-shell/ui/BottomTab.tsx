'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon } from '@/shared/ui/icon';
import { MESSAGES } from '../config/messages';
import { NAV_ITEMS } from '../config/navigation';

const TAB_BASE =
  'flex flex-1 flex-col items-center justify-center gap-1 text-xs';
const TAB_ACTIVE = 'font-semibold text-text-primary';
const TAB_IDLE = 'text-text-secondary';
const TAB_NOT_READY = 'text-text-tertiary';

export default function BottomTab() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 flex h-16 border-t border-line-soft bg-surface-deep backdrop-blur-sm md:hidden">
      {NAV_ITEMS.map((item) => {
        if (!item.ready) {
          return (
            <span
              key={item.href}
              className={`${TAB_BASE} ${TAB_NOT_READY}`}
              title={MESSAGES.notReady}
            >
              <Icon name={item.icon} />
              {item.label}
            </span>
          );
        }

        const isActive = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`${TAB_BASE} ${isActive ? TAB_ACTIVE : TAB_IDLE}`}
            aria-current={isActive ? 'page' : undefined}
          >
            <Icon name={item.icon} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
