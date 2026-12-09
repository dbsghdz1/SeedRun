import Link from 'next/link';
import { currentUser } from '@clerk/nextjs/server';
import { MESSAGES } from '../config/messages';

export default async function SidebarUser() {
  const user = await currentUser();

  if (!user) {
    return (
      <Link
        href="/sign-in"
        className="flex h-11 items-center justify-center rounded-control bg-accent font-semibold text-text-primary"
      >
        {MESSAGES.signIn}
      </Link>
    );
  }

  const nickname = user.username ?? user.firstName ?? MESSAGES.defaultNickname;

  return (
    <div className="flex items-center gap-3 rounded-control border border-line px-3 py-3">
      <span className="flex size-9 items-center justify-center rounded-full bg-accent-dim text-sm font-semibold text-accent-soft">
        {nickname.slice(0, 1)}
      </span>
      <span className="truncate text-sm font-semibold">{nickname}</span>
    </div>
  );
}
