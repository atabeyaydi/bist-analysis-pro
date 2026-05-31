import { and, desc, eq, gte } from "drizzle-orm";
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
  }
  return fresh;
}

async function getCachedHistory(
  yahooTicker: string,
  symbol: string,
  interval: HistoryInterval,
  range: HistoryRange,
): Promise<YFOHLCVPoint[]> {
  const cacheKey = `${yahooTicker}:${interval}:${range}`;
  const now = Date.now();

  const mem = memHistoryCache.get(cacheKey);
  if (mem && now - mem.at < HISTORY_TTL_MS) return mem.points;

  const db = await getDb();
  if (db) {
    try {
      const cutoff = new Date(now - HISTORY_TTL_MS);
      const rows = await db
        .select()
        .from(marketHistory)
        .where(and(eq(marketHistory.yahooTicker, yahooTicker), gte(marketHistory.fetchedAt, cutoff)))
        .orderBy(desc(marketHistory.fetchedAt))
        .limit(1);

      if (rows.length > 0) {
        const points = await db
          .select()
          .from(marketHistory)
          .where(eq(marketHistory.yahooTicker, yahooTicker))
          .orderBy(desc(marketHistory.fetchedAt));

        if (points.length > 0) {
          const mapped: YFOHLCVPoint[] = points.map(p => ({
            timestamp: Math.floor(p.fetchedAt.getTime() / 1000),
            date: p.tradeDate,
            open: Number(p.open ?? 0),
            high: Number(p.high ?? 0),
            low: Number(p.low ?? 0),
            close: Number(p.close),
            volume: p.volume ?? 0,
          }));
          memHistoryCache.set(cacheKey, { points: mapped, at: now });
          return mapped;
        }
      }
    } catch { }
  }

  const fresh = await fetchHistory(yahooTicker, interval, range);
  if (fresh.length > 0) {
    memHistoryCache.set(cacheKey, { points: fresh, at: now });
    if (db) {
      try {
        await db.delete(marketHistory).where(eq(marketHistory.yahooTicker, yahooTicker));
        const toInsert = fresh.map(p => ({
          symbol,
          yahooTicker,
          tradeDate: p.date,
          open: String(p.open),
          high: String(p.high),
          low: String(p.low),
          close: String(p.close),
          volume: p.volume,
          fetchedAt: new Date(p.timestamp * 1000),
        }));
        const CHUNK = 100;
        for (let i = 0; i < toInsert.length; i += CHUNK) {
          await db.insert(marketHistory).values(toInsert.slice(i, i + CHUNK));
        }
      } catch { }
    }
  }
  return fresh;
}

const timeframeMap: Record<string, { interval: HistoryInterval; range: HistoryRange }> = {
  "1D": { interval: "1d",  range: "5d"  },
  "1W": { interval: "1d",  range: "1mo" },
  "1M": { interval: "1d",  range: "3mo" },
  "3M": { interval: "1d",  range: "1y"  },
  "1Y": { interval: "1wk", range: "5y"  },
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
      if (!stock) return null;
      return getCachedQuote(stock.yahooTicker, stock.symbol);
    }),

  history: publicProcedure
    .input(z.object({
      symbol: z.string().max(16),
      timeframe: z.enum(["1D", "1W", "1M", "3M", "1Y"]).default("1M"),
    }))
    .query(async ({ input }) => {
      const stock = getStockBySymbol(input.symbol.toUpperCase());
      if (!stock) return [];
      const { interval, range } = timeframeMap[input.timeframe];
      const points = await getCachedHistory(stock.yahooTicker, stock.symbol, interval, range);

      const tfMap: Record<string, number> = { "1D": 1, "1W": 7, "1M": 22, "3M": 66, "1Y": 52 };
      const maxPoints = tfMap[input.timeframe] ?? 52;
      return points.slice(-maxPoints);
    }),
});
