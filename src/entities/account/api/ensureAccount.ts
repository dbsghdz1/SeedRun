import 'server-only';
import { getDB, users, accounts } from '@/shared/db';

const INITIAL_CASH_KRW = 10_000_000n;
export async function ensureAccount(userId: string, nickname: string) {
  const db = getDB();

  await db.transaction(async (tx) => {
    await tx
      .insert(users)
      .values({
        clerkUserId: userId,
        nickname,
      })
      .onConflictDoNothing();

    await tx
      .insert(accounts)
      .values({
        userId,
        cashKrw: INITIAL_CASH_KRW,
        totalDeposited: INITIAL_CASH_KRW,
      })
      .onConflictDoNothing();
  });
}
