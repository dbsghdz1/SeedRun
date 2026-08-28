import { Pool } from '@neondatabase/serverless';
import { sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/neon-serverless';
import { users, accounts, rankSnapshots } from './schema';

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error('DATABASE_URL is not set');
}

const pool = new Pool({ connectionString: databaseUrl });
const db = drizzle(pool);

const DEPOSITED = 10_000_000n;

// 보유 코인이 없으므로 평가액 = 현금이다. 그래서 수익률이 계좌 값만으로 정확히 결정된다.
// 현금과 수익률을 따로 적으면 둘이 어긋날 수 있어 현금 하나만 적고 나머지는 파생시킨다.
const profiles = [
  { id: 'seed_user_01', nickname: '가상투자자1', cash: 12_000_000n },
  { id: 'seed_user_02', nickname: '가상투자자2', cash: 11_000_000n },
  { id: 'seed_user_03', nickname: '가상투자자3', cash: 10_000_000n },
  { id: 'seed_user_04', nickname: '가상투자자4', cash: 9_500_000n },
  { id: 'seed_user_05', nickname: '가상투자자5', cash: 8_500_000n },
];

// numeric(20,10) 문자열을 정수 연산만으로 만든다. 실제 수익률 함수는 D5에서 model/에 만든다.
const SCALE = 10_000_000_000n;

function returnRateOf(cash: bigint, deposited: bigint): string {
  const scaled = ((cash - deposited) * SCALE) / deposited;
  const sign = scaled < 0n ? '-' : '';
  const abs = scaled < 0n ? -scaled : scaled;
  return `${sign}${abs / SCALE}.${(abs % SCALE).toString().padStart(10, '0')}`;
}

const seedUsers: (typeof users.$inferInsert)[] = profiles.map((p) => ({
  clerkUserId: p.id,
  nickname: p.nickname,
}));

const seedAccounts: (typeof accounts.$inferInsert)[] = profiles.map((p) => ({
  userId: p.id,
  cashKrw: p.cash,
  totalDeposited: DEPOSITED,
}));

const seedRankSnapshots: (typeof rankSnapshots.$inferInsert)[] = profiles.map(
  (p, index) => ({
    userId: p.id,
    returnRate: returnRateOf(p.cash, DEPOSITED),
    totalValue: p.cash,
    rank: index + 1,
  }),
);

async function seed() {
  // FK 순서대로 넣어야 하고, 하나라도 실패하면 전부 되돌려야 하므로 한 트랜잭션이다.
  // neon-http 드라이버는 여기서 에러를 던진다 — 이 seed가 곧 드라이버 검증이다.
  await db.transaction(async (tx) => {
    await tx.insert(users).values(seedUsers).onConflictDoNothing();

    // 값이 바뀌면 재실행으로 수렴해야 하므로 덮어쓴다.
    // excluded는 "충돌 때문에 못 들어간 그 행"을 가리키는 Postgres 예약 테이블이다.
    await tx
      .insert(accounts)
      .values(seedAccounts)
      .onConflictDoUpdate({
        target: accounts.userId,
        set: {
          cashKrw: sql`excluded.cash_krw`,
          totalDeposited: sql`excluded.total_deposited`,
        },
      });

    await tx
      .insert(rankSnapshots)
      .values(seedRankSnapshots)
      .onConflictDoUpdate({
        target: rankSnapshots.userId,
        set: {
          returnRate: sql`excluded.return_rate`,
          totalValue: sql`excluded.total_value`,
          rank: sql`excluded.rank`,
        },
      });
  });
}

seed()
  .then(() => {
    console.log('database seeded successfully');
  })
  .catch((error) => {
    console.error('database seed failed', error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
