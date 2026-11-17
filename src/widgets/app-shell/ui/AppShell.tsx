import { ReactNode } from 'react';

export default function AppShell({ children }: { children: ReactNode } ) {
  return (
    <div className="flex h-screen">
      <div className="bg-surface-deep border-r border-line-soft w-58">
        메뉴
      </div>
      <div className="flex-1 flex flex-col">
        <div className="border-b border-line-soft h-16">상단 바</div>
        <div className="flex-1 overflow-y-auto p-6">{children}</div>
      </div>
    </div>
  )
}