'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon } from '@/shared/ui/icon';
import { NAV_ITEMS } from '../config/navigation';

const ITEM_BASE =
  'flex h-11 items-center gap-3 rounded-control px-3 text-[15px]';
const ITEM_ACTIVE = 'bg-accent-dim font-semibold text-text-primary';
const ITEM_IDLE =
  'text-text-secondary hover:bg-line-soft hover:text-text-primary';
const ITEM_NOT_READY = 'cursor-default text-text-tertiary';

export default function NavMenu() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1">
      <span className="mb-1 px-3 text-xs text-text-tertiary">메뉴</span>
      {NAV_ITEMS.map((item) => {
        if (!item.ready) {
          return (
            <span
              key={item.href}
              className={`${ITEM_BASE} ${ITEM_NOT_READY}`}
              title="준비 중"
            >
              <Icon name={item.icon} />
              {item.label}
              <span className="ml-auto text-xs">준비 중</span>
            </span>
          );
        }

        const isActive = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`${ITEM_BASE} ${isActive ? ITEM_ACTIVE : ITEM_IDLE}`}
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
