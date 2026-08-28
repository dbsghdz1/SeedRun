import { Show, SignInButton, UserButton } from '@clerk/nextjs';
import Link from 'next/link';

const menus = [
  { label: '홈', href: '/' },
  { label: '마켓', href: '/market' },
  { label: '새 기록', href: '/diary/new' },
  { label: '설정', href: '/settings' },
];

export default function TopNav() {
  return (
    <header className="glass-pill flex h-14 items-center gap-8 px-5">
      <Link href="/" className="flex items-center gap-2.5">
        <span className="flex size-[30px] items-center justify-center rounded-[10px] bg-accent text-sm font-bold">
          M
        </span>
        <span className="text-base font-bold">MyCryptoDiary</span>
      </Link>

      <nav className="flex items-center gap-7 text-sm font-medium text-text-secondary">
        {menus.map((menu) => (
          <Link
            key={menu.href}
            href={menu.href}
            className="hover:text-text-primary"
          >
            {menu.label}
          </Link>
        ))}
      </nav>

      <div className="ml-auto flex h-10 w-72 items-center rounded-full bg-surface-deep border border-line-soft gap-2 px-4">
        <div className="text-accent font-bold">/</div>
        <div className="text-text-tertiary">눌러 검색하세요</div>
      </div>
      <Show
        fallback={
          <div>
            <SignInButton />
          </div>
        }
        when="signed-in"
      >
        <div>
          <UserButton />
        </div>
      </Show>
    </header>
  );
}
