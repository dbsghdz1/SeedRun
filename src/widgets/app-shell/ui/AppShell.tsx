import type { ReactNode } from 'react';

export default function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-screen">
      <aside className="bg-surface-deep border-r border-line-soft w-58 flex flex-col px-4 py-5 gap-6">
        <div>CoinPilot</div>
        <nav>
          <div>대시보드</div>
          <div>거래소</div>
          <div>내 자산</div>
          <div>랭킹</div>
        </nav>
        <div className="mt-auto">로그인</div>
      </aside>
      <div className="flex-1 flex flex-col">
        <header className="border-b border-line-soft h-16 px-6 flex items-center">
          상단 바
        </header>
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}
