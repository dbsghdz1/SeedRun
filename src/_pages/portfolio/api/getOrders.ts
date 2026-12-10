import 'server-only';
import { getDB, orders } from '@/shared/db';
import { desc, eq } from 'drizzle-orm';

export async function getOrders(userId: string) {
  const db = getDB();
  const userOrders = await db
    .select()
    .from(orders)
    .where(eq(orders.userId, userId))
    .orderBy(desc(orders.createdAt));
  return userOrders;
}
