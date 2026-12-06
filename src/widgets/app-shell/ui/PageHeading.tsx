'use client';

import { usePathname } from 'next/navigation';
import { NAV_ITEMS } from '../config/navigation';

export default function PageHeading() {
  const pathname = usePathname();
  const current = NAV_ITEMS.find((item) => item.href === pathname);

  if (!current) {
    return null;
  }

  return (
    <div className="flex items-baseline gap-3">
      <h1 className="text-xl font-bold whitespace-nowrap">{current.label}</h1>
      <span className="text-sm text-text-tertiary hidden md:inline">
        {current.description}
      </span>
    </div>
  );
}
