import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { users, accounts, rankSnapshots } from './schema';

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error('DATABASE_URL is not set');
}

const sql = neon(databaseUrl);
const db = drizzle(sql);

const seedUsers: (typeof users.$inferInsert)[] = [
  {
    clerkUserId: 'seed_user_01',
    nickname: '닉네임1',
  },
  {
    clerkUserId: 'seed_user_02',
    nickname: '닉네임2',
  },
  {
    clerkUserId: 'seed_user_03',
    nickname: '닉네임3',
  },
  {
    clerkUserId: 'seed_user_04',
    nickname: '닉네임4',
  },
  {
    clerkUserId: 'seed_user_05',
    nickname: '닉네임5',
  },
];

const seedAccounts: (typeof accounts.$inferInsert)[] = seedUsers.map(
  (user) => ({
    userId: user.clerkUserId,
    cashKrw: 10_000_000n,
    totalDeposited: 10_000_000n,
  }),
);

const seedRankSnapshots: (typeof rankSnapshots.$inferInsert)[] = [
  {
    userId: 'seed_user_01',
    returnRate: '0.2000000000',
    totalValue: 12_000_000n,
    rank: 1,
  },
  {
    userId: 'seed_user_02',
    returnRate: '0.1000000000',
    totalValue: 11_000_000n,
    rank: 2,
  },
  {
    userId: 'seed_user_03',
    returnRate: '0.0000000000',
    totalValue: 10_000_000n,
    rank: 3,
  },
  {
    userId: 'seed_user_04',
    returnRate: '-0.0500000000',
    totalValue: 9_500_000n,
    rank: 4,
  },
  {
    userId: 'seed_user_05',
    returnRate: '-0.1500000000',
    totalValue: 8_500_000n,
    rank: 5,
  },
];

async function seed() {
  await db.insert(users).values(seedUsers).onConflictDoNothing();
  await db.insert(accounts).values(seedAccounts).onConflictDoNothing();
  await db
    .insert(rankSnapshots)
    .values(seedRankSnapshots)
    .onConflictDoNothing();
}

seed()
  .then(() => {
    console.log('database seeded successfully');
  })
  .catch((error) => {
    console.error('database seed failed', error);
    process.exitCode = 1;
  });
