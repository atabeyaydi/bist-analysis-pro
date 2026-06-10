import {
  bigint,
  decimal,
  index,
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export const marketQuotes = mysqlTable("market_quotes", {
  id: int("id").autoincrement().primaryKey(),
  symbol: varchar("symbol", { length: 16 }).notNull(),
  yahooTicker: varchar("yahooTicker", { length: 24 }).notNull(),
  price: decimal("price", { precision: 14, scale: 4 }).notNull(),
  open: decimal("open", { precision: 14, scale: 4 }),
  high: decimal("high", { precision: 14, scale: 4 }),
  low: decimal("low", { precision: 14, scale: 4 }),
  previousClose: decimal("previousClose", { precision: 14, scale: 4 }),
  changePct: decimal("changePct", { precision: 8, scale: 4 }),
  volume: bigint("volume", { mode: "number" }),
  marketCap: bigint("marketCap", { mode: "number" }),
  fetchedAt: timestamp("fetchedAt").notNull(),
}, (table) => ({
  // ⚡ Bolt Optimization: Composite index for fast lookups by ticker and recency
  // Accelerates queries in getCachedQuote like: .where(eq(marketQuotes.yahooTicker, yahooTicker)).orderBy(desc(marketQuotes.fetchedAt))
  tickerFetchedIdx: index("ticker_fetched_idx").on(table.yahooTicker, table.fetchedAt),
}));

export const marketHistory = mysqlTable("market_history", {
  id: int("id").autoincrement().primaryKey(),
  symbol: varchar("symbol", { length: 16 }).notNull(),
  yahooTicker: varchar("yahooTicker", { length: 24 }).notNull(),
  intervalRange: varchar("intervalRange", { length: 8 }).notNull(),
  tradeDate: varchar("tradeDate", { length: 10 }).notNull(),
  open: decimal("open", { precision: 14, scale: 4 }),
  high: decimal("high", { precision: 14, scale: 4 }),
  low: decimal("low", { precision: 14, scale: 4 }),
  close: decimal("close", { precision: 14, scale: 4 }).notNull(),
  volume: bigint("volume", { mode: "number" }),
  fetchedAt: timestamp("fetchedAt").notNull(),
}, (table) => ({
  // ⚡ Bolt Optimization: Indexes to accelerate historical data retrievals in getCachedHistory
  // Accelerates exact interval lookups sorted by trade date or fetch time
  tickerIntervalDateIdx: index("ticker_interval_date_idx").on(table.yahooTicker, table.intervalRange, table.tradeDate),
  tickerIntervalFetchedIdx: index("ticker_interval_fetched_idx").on(table.yahooTicker, table.intervalRange, table.fetchedAt),
}));

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type MarketQuote = typeof marketQuotes.$inferSelect;
export type MarketHistory = typeof marketHistory.$inferSelect;
