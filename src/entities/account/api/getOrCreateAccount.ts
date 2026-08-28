import { auth, currentUser } from '@clerk/nextjs/server';
import { getDB, users, accounts } from '@/shared/db';
import { eq } from 'drizzle-orm';
const INITIAL_BALANCE = 10_000_000n;

export async function getOrCreateAccount() {
  const { userId } = await auth();
  if (!userId) return null;

  const user = await currentUser();
  if (!user) return null;

  const nickname =
    user.username ?? user.firstName ?? `투자자-${userId.slice(-6)}`;

  const db = getDB();
  return await db.transaction(async (tx) => {
    await tx
      .insert(users)
      .values({ clerkUserId: userId, nickname })
      .onConflictDoNothing();
    await tx
      .insert(accounts)
      .values({
        userId,
        cashKrw: INITIAL_BALANCE,
        totalDeposited: INITIAL_BALANCE,
      })
      .onConflictDoNothing({ target: accounts.userId });
    const [account] = await tx
      .select()
      .from(accounts)
      .where(eq(accounts.userId, userId))
      .limit(1);
    return account ?? null;
  });
}
