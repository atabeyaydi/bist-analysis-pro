import { TRPCError } from "@trpc/server";
import { and, asc, desc, eq, gte } from "drizzle-orm";
import { z } from "zod";
import { BIST100_INDEX_TICKER, BIST100_STOCKS, getStockBySymbol } from "../../shared/bist100";
import { marketHistory, marketQuotes } from "../../drizzle/schema";
import { getDb } from "../db";
import { fetchHistory, fetchQuote, type HistoryInterval, type HistoryRange, type YFOHLCVPoint, type YFQuote } from "../services/yahooFinance";
import { publicProcedure, router } from "../_core/trpc";

const QUOTE_TTL_MS   = 5 * 60 * 1000;
const HISTORY_TTL_MS = 60 * 60 * 1000;

const memQuoteCache  = new Map<string, YFQuote>();
const memHistoryCache = new Map<string, { points: YFOHLCVPoint[]; at: number }>();

async function getStaleQuote(yahooTicker: string): Promise<YFQuote | null> {
  const mem = memQuoteCache.get(yahooTicker);
  if (mem) return mem;
  const db = await getDb();
  if (!db) return null;
  try {
    const rows = await db
      .select()
      .from(marketQuotes)
      .where(eq(marketQuotes.yahooTicker, yahooTicker))
      .orderBy(desc(marketQuotes.fetchedAt))
      .limit(1);
    if (rows.length === 0) return null;
    const r = rows[0];
    return {
      symbol: yahooTicker,
      price: Number(r.price),
      open: Number(r.open ?? 0),
      high: Number(r.high ?? 0),
      low: Number(r.low ?? 0),
      previousClose: Number(r.previousClose ?? 0),
      changePct: Number(r.changePct ?? 0),
      volume: r.volume ?? 0,
      marketCap: r.marketCap ?? null,
      fetchedAt: r.fetchedAt.getTime(),
    };
  } catch {
    return null;
  }
}

async function getStaleHistory(yahooTicker: string, intervalRange: string): Promise<YFOHLCVPoint[]> {
  const cacheKey = `${yahooTicker}:${intervalRange}`;
  const mem = memHistoryCache.get(cacheKey);
  if (mem) return mem.points;
  const db = await getDb();
  if (!db) return [];
  try {
    const rows = await db
      .select()
      .from(marketHistory)
      .where(and(eq(marketHistory.yahooTicker, yahooTicker), eq(marketHistory.intervalRange, intervalRange)))
      .orderBy(asc(marketHistory.tradeDate));
    return rows.map(r => ({
      timestamp: Math.floor(r.fetchedAt.getTime() / 1000),
      date: r.tradeDate,
      open: Number(r.open ?? 0),
      high: Number(r.high ?? 0),
      low: Number(r.low ?? 0),
      close: Number(r.close),
      volume: r.volume ?? 0,
    }));
  } catch {
    return [];
  }
}

async function getCachedQuote(yahooTicker: string, symbol: string): Promise<YFQuote | null> {
  const now = Date.now();

  const mem = memQuoteCache.get(yahooTicker);
  if (mem && now - mem.fetchedAt < QUOTE_TTL_MS) return mem;

  const db = await getDb();
  if (db) {
    try {
      const cutoff = new Date(now - QUOTE_TTL_MS);
      const rows = await db
        .select()
        .from(marketQuotes)
        .where(and(eq(marketQuotes.yahooTicker, yahooTicker), gte(marketQuotes.fetchedAt, cutoff)))
        .orderBy(desc(marketQuotes.fetchedAt))
        .limit(1);
      if (rows.length > 0) {
        const r = rows[0];
        const q: YFQuote = {
          symbol: yahooTicker,
          price: Number(r.price),
          open: Number(r.open ?? 0),
          high: Number(r.high ?? 0),
          low: Number(r.low ?? 0),
          previousClose: Number(r.previousClose ?? 0),
          changePct: Number(r.changePct ?? 0),
          volume: r.volume ?? 0,
          marketCap: r.marketCap ?? null,
          fetchedAt: r.fetchedAt.getTime(),
        };
        memQuoteCache.set(yahooTicker, q);
        return q;
      }
    } catch { }
  }

  const fresh = await fetchQuote(yahooTicker);
  if (fresh) {
    memQuoteCache.set(yahooTicker, fresh);
    if (db) {
      try {
        await db.insert(marketQuotes).values({
          symbol,
          yahooTicker,
          price: String(fresh.price),
          open: String(fresh.open),
          high: String(fresh.high),
          low: String(fresh.low),
          previousClose: String(fresh.previousClose),
          changePct: String(fresh.changePct),
          volume: fresh.volume,
          marketCap: fresh.marketCap ?? undefined,
          fetchedAt: new Date(fresh.fetchedAt),
        });
      } catch { }
    }
    return fresh;
  }

  return getStaleQuote(yahooTicker);
}

async function getCachedHistory(
  yahooTicker: string,
  symbol: string,
  interval: HistoryInterval,
  range: HistoryRange,
): Promise<YFOHLCVPoint[]> {
  const intervalRange = `${interval}:${range}`;
  const cacheKey = `${yahooTicker}:${intervalRange}`;
  const now = Date.now();

  const mem = memHistoryCache.get(cacheKey);
  if (mem && now - mem.at < HISTORY_TTL_MS) return mem.points;

  const db = await getDb();
  if (db) {
    try {
      const cutoff = new Date(now - HISTORY_TTL_MS);
      const freshCheck = await db
        .select({ fetchedAt: marketHistory.fetchedAt })
        .from(marketHistory)
        .where(
          and(
            eq(marketHistory.yahooTicker, yahooTicker),
            eq(marketHistory.intervalRange, intervalRange),
            gte(marketHistory.fetchedAt, cutoff),
          )
        )
        .orderBy(desc(marketHistory.fetchedAt))
        .limit(1);

      if (freshCheck.length > 0) {
        const rows = await db
          .select()
          .from(marketHistory)
          .where(
            and(
              eq(marketHistory.yahooTicker, yahooTicker),
              eq(marketHistory.intervalRange, intervalRange),
            )
          )
          .orderBy(asc(marketHistory.tradeDate));

        if (rows.length > 0) {
          const points: YFOHLCVPoint[] = rows.map(r => ({
            timestamp: Math.floor(r.fetchedAt.getTime() / 1000),
            date: r.tradeDate,
            open: Number(r.open ?? 0),
            high: Number(r.high ?? 0),
            low: Number(r.low ?? 0),
            close: Number(r.close),
            volume: r.volume ?? 0,
          }));
          memHistoryCache.set(cacheKey, { points, at: now });
          return points;
        }
      }
    } catch { }
  }

  const fresh = await fetchHistory(yahooTicker, interval, range);
  if (fresh.length > 0) {
    memHistoryCache.set(cacheKey, { points: fresh, at: now });
    if (db) {
      try {
        const fetchTime = new Date();
        await db
          .delete(marketHistory)
          .where(
            and(
              eq(marketHistory.yahooTicker, yahooTicker),
              eq(marketHistory.intervalRange, intervalRange),
            )
          );
        const CHUNK = 100;
        for (let i = 0; i < fresh.length; i += CHUNK) {
          await db.insert(marketHistory).values(
            fresh.slice(i, i + CHUNK).map(p => ({
              symbol,
              yahooTicker,
              intervalRange,
              tradeDate: p.date,
              open: String(p.open),
              high: String(p.high),
              low: String(p.low),
              close: String(p.close),
              volume: p.volume,
              fetchedAt: fetchTime,
            }))
          );
        }
      } catch { }
    }
    return fresh;
  }

  return getStaleHistory(yahooTicker, intervalRange);
}

const timeframeMap: Record<string, { interval: HistoryInterval; range: HistoryRange }> = {
  "1D": { interval: "1d",  range: "5d"  },
  "1W": { interval: "1d",  range: "1mo" },
  "1M": { interval: "1d",  range: "3mo" },
  "3M": { interval: "1d",  range: "1y"  },
  "1Y": { interval: "1wk", range: "5y"  },
};

const timeframeMaxPoints: Record<string, number> = {
  "1D": 1, "1W": 7, "1M": 22, "3M": 66, "1Y": 52,
};

export const marketRouter = router({
  bist100List: publicProcedure.query(async () => {
    const results = await Promise.allSettled(
      BIST100_STOCKS.map(stock =>
        getCachedQuote(stock.yahooTicker, stock.symbol).then(q => ({ stock, quote: q }))
      )
    );

    return results.map((r, i) => {
      const stock = BIST100_STOCKS[i];
      const quote = r.status === "fulfilled" ? r.value.quote : null;
      return {
        symbol: stock.symbol,
        yahooTicker: stock.yahooTicker,
        name: stock.name,
        sector: stock.sector,
        marketCapBillionTry: stock.marketCapBillionTry,
        avgVolumeMillion: stock.avgVolumeMillion,
        price: quote?.price ?? null,
        changePct: quote?.changePct ?? null,
        volume: quote?.volume ?? null,
        open: quote?.open ?? null,
        high: quote?.high ?? null,
        low: quote?.low ?? null,
        previousClose: quote?.previousClose ?? null,
        fetchedAt: quote?.fetchedAt ?? null,
        isStale: quote !== null && Date.now() - (quote.fetchedAt) > QUOTE_TTL_MS,
      };
    });
  }),

  indexQuote: publicProcedure.query(async () => {
    const q = await getCachedQuote(BIST100_INDEX_TICKER, "XU100");
    return q;
  }),

  quote: publicProcedure
    .input(z.object({ symbol: z.string().max(16) }))
    .query(async ({ input }) => {
      const stock = getStockBySymbol(input.symbol.toUpperCase());
      if (!stock) {
        throw new TRPCError({ code: "NOT_FOUND", message: `Unknown symbol: ${input.symbol}` });
      }
      const q = await getCachedQuote(stock.yahooTicker, stock.symbol);
      if (!q) {
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Market data unavailable — no cached or live data found" });
      }
      return { ...q, isStale: Date.now() - q.fetchedAt > QUOTE_TTL_MS };
    }),

  history: publicProcedure
    .input(z.object({
      symbol: z.string().max(16),
      timeframe: z.enum(["1D", "1W", "1M", "3M", "1Y"]).default("1M"),
    }))
    .query(async ({ input }) => {
      const stock = getStockBySymbol(input.symbol.toUpperCase());
      if (!stock) {
        throw new TRPCError({ code: "NOT_FOUND", message: `Unknown symbol: ${input.symbol}` });
      }
      const { interval, range } = timeframeMap[input.timeframe];
      const all = await getCachedHistory(stock.yahooTicker, stock.symbol, interval, range);

      if (all.length === 0) {
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Price history unavailable — no cached or live data found" });
      }

      const maxPoints = timeframeMaxPoints[input.timeframe] ?? 52;
      return all.slice(-maxPoints);
    }),
});
