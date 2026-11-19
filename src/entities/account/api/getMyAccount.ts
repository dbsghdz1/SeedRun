import 'server-only';
import { currentUser } from '@clerk/nextjs/server';
import { eq } from 'drizzle-orm';
import { getDB, accounts } from '@/shared/db';
import { ensureAccount } from './ensureAccount';
import { auth } from '@clerk/nextjs/server';

export async function getMyAccount() {
  const { userId } = await auth();
  if (!userId) return null;
  const user = await currentUser();
  if (!user) return null;

  const nickname = user.username ?? user.firstName ?? '투자자';
  await ensureAccount(user.id, nickname);

  const db = getDB();
  const [account] = await db
    .select()
    .from(accounts)
    .where(eq(accounts.userId, userId));

  return account;
}
