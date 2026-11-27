import Link from 'next/link';
import { Show, UserButton } from '@clerk/nextjs';
import HeaderCash from './HeaderCash';

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen">
      <aside className="bg-surface-deep border-r border-line-soft w-58 flex flex-col px-4 py-5 gap-6">
        <div>CoinPilot</div>
        <nav>
          <div>대시보드</div>
          <div>
            <Link href="/">거래소</Link>
          </div>
          <div>
            <Link href="/portfolio">내 자산</Link>
          </div>
          <div>랭킹</div>
        </nav>
        <div className="mt-auto">
          <Show when="signed-out">
            <Link href="/sign-in">로그인</Link>
          </Show>
          <Show when="signed-in">
            <UserButton />
          </Show>
        </div>
      </aside>
      <div className="flex-1 flex flex-col">
        <header className="border-b border-line-soft h-16 px-6 flex items-center">
          <HeaderCash />
        </header>
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}
