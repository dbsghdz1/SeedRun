import { Show, UserButton } from '@clerk/nextjs';
import Image from 'next/image';
import Link from 'next/link';
import BottomTab from './BottomTab';
import HeaderCash from './HeaderCash';
import NavMenu from './NavMenu';
import PageHeading from './PageHeading';
import SidebarUser from './SidebarUser';
import { APP_NAME } from '@/shared/config';
import { MESSAGES } from '../config/messages';

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen">
      <aside className="hidden md:flex w-58 shrink-0 flex-col gap-8 border-r border-line-soft bg-surface-deep px-4 py-5">
        <div className="flex items-center gap-2.5 px-1">
          <span className="flex size-8 items-center justify-center rounded-control">
            <Image src="/logo.svg" width={32} height={32} alt="" />
          </span>
          <span className="text-lg font-bold">{APP_NAME}</span>
        </div>
        <NavMenu />
        <div className="mt-auto">
          <SidebarUser />
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-line-soft px-6">
          <PageHeading />
          <div className="flex items-center gap-3">
            <HeaderCash />
            <Show when="signed-in">
              <UserButton />
            </Show>
            <Show when="signed-out">
              <Link
                href="/sign-in"
                className="flex h-10 items-center rounded-control bg-accent px-4 text-sm font-semibold text-text-primary md:hidden"
              >
                {MESSAGES.signIn}
              </Link>
            </Show>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-6 pb-22 md:pb-6">
          {children}
        </main>
      </div>
      <BottomTab />
    </div>
  );
}
