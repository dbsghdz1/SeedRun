import {
  pgTable,
  text,
  timestamp,
  bigint,
  numeric,
  primaryKey,
  uuid,
  pgEnum,
  integer,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  clerkUserId: text('clerk_user_id').primaryKey(),
  nickname: text('nickname').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const accounts = pgTable('accounts', {
  userId: text('user_id')
    .references(() => users.clerkUserId, {
      onDelete: 'cascade',
    })
    .primaryKey(),
  cashKrw: bigint('cash_krw', { mode: 'bigint' }).notNull(),
  totalDeposited: bigint('total_deposited', { mode: 'bigint' }).notNull(),
});

export const holdings = pgTable(
  'holdings',
  {
    userId: text('user_id')
      .references(() => accounts.userId, {
        onDelete: 'cascade',
      })
      .notNull(),
    market: text('market').notNull(),
    quantity: numeric('quantity', { precision: 30, scale: 8 }).notNull(),
    avgBuyPrice: numeric('avg_buy_price', {
      precision: 30,
      scale: 8,
    }).notNull(),
  },
  (table) => [
    primaryKey({
      columns: [table.userId, table.market],
    }),
  ],
);

export const orderSide = pgEnum('order_side', ['BUY', 'SELL']);
export const orders = pgTable('orders', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: text('user_id')
    .references(() => accounts.userId, {
      onDelete: 'cascade',
    })
    .notNull(),
  market: text('market').notNull(),
  side: orderSide('side').notNull(),
  quantity: numeric('quantity', { precision: 30, scale: 8 }).notNull(),
  price: numeric('price', { precision: 30, scale: 8 }).notNull(),
  amount: bigint('amount', { mode: 'bigint' }).notNull(),
  fee: bigint('fee', { mode: 'bigint' }).notNull(),
  realizedPnl: bigint('realized_pnl', { mode: 'bigint' }),
  reason: text('reason'),
  review: text('review'),
  reviewedAt: timestamp('reviewed_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const adRewards = pgTable('ad_rewards', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: text('user_id')
    .references(() => accounts.userId, { onDelete: 'cascade' })
    .notNull(),
  amount: bigint('amount', { mode: 'bigint' }).notNull(),
  providerTxnId: text('provider_txn_id').notNull().unique(),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const rankSnapshots = pgTable('rank_snapshots', {
  userId: text('user_id')
    .references(() => accounts.userId, { onDelete: 'cascade' })
    .primaryKey(),
  returnRate: numeric('return_rate', { precision: 20, scale: 10 }).notNull(),
  totalValue: bigint('total_value', { mode: 'bigint' }).notNull(),
  rank: integer('rank').notNull(),
  snapshotAt: timestamp('snapshot_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
});
