import axios from "axios";

const YF_BASE = "https://query1.finance.yahoo.com/v8/finance/chart";

const HEADERS = {
  "User-Agent": "Mozilla/5.0 (compatible; BIST-Analysis-Pro/1.0)",
  Accept: "application/json",
};

export type YFQuote = {
  symbol: string;
  price: number;
  open: number;
  high: number;
  low: number;
  previousClose: number;
  changePct: number;
  volume: number;
  marketCap: number | null;
  fetchedAt: number;
};

export type YFOHLCVPoint = {
  timestamp: number;
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
};

export type HistoryInterval = "1d" | "1wk" | "1mo";
export type HistoryRange = "1d" | "5d" | "1mo" | "3mo" | "1y" | "5y";

const sleep = (ms: number) => new Promise(res => setTimeout(res, ms));

async function fetchWithRetry<T>(url: string, params: Record<string, string>, retries = 3): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      const res = await axios.get<T>(url, {
        params,
        headers: HEADERS,
        timeout: 12_000,
      });
      return res.data;
    } catch (err) {
      lastErr = err;
      if (attempt < retries - 1) {
        await sleep(500 * Math.pow(2, attempt));
      }
    }
  }
  throw lastErr;
}

export async function fetchQuote(yahooTicker: string): Promise<YFQuote | null> {
  try {
    const data = await fetchWithRetry<any>(
      `${YF_BASE}/${encodeURIComponent(yahooTicker)}`,
      { interval: "1m", range: "1d" },
    );

    const result = data?.chart?.result?.[0];
    if (!result) return null;

    const meta = result.meta;
    const price = meta.regularMarketPrice ?? meta.chartPreviousClose ?? 0;
    const previousClose = meta.chartPreviousClose ?? meta.previousClose ?? price;
    const changePct = previousClose !== 0
      ? ((price - previousClose) / previousClose) * 100
      : 0;

    return {
      symbol: yahooTicker,
      price: Number(price.toFixed(2)),
      open: meta.regularMarketOpen ?? price,
      high: meta.regularMarketDayHigh ?? price,
      low: meta.regularMarketDayLow ?? price,
      previousClose: Number(previousClose.toFixed(2)),
      changePct: Number(changePct.toFixed(2)),
      volume: meta.regularMarketVolume ?? 0,
      marketCap: meta.marketCap ?? null,
      fetchedAt: Date.now(),
    };
  } catch {
    return null;
  }
}

export async function fetchHistory(
  yahooTicker: string,
  interval: HistoryInterval = "1d",
  range: HistoryRange = "1y",
): Promise<YFOHLCVPoint[]> {
  try {
    const data = await fetchWithRetry<any>(
      `${YF_BASE}/${encodeURIComponent(yahooTicker)}`,
      { interval, range },
    );

    const result = data?.chart?.result?.[0];
    if (!result) return [];

    const timestamps: number[] = result.timestamp ?? [];
    const quotes = result.indicators?.quote?.[0];
    if (!quotes || timestamps.length === 0) return [];

    const points: YFOHLCVPoint[] = [];
    for (let i = 0; i < timestamps.length; i++) {
      const close = quotes.close?.[i];
      if (close == null) continue;
      const date = new Date(timestamps[i] * 1000);
      points.push({
        timestamp: timestamps[i],
        date: date.toISOString().split("T")[0],
        open:   Number((quotes.open?.[i]   ?? close).toFixed(2)),
        high:   Number((quotes.high?.[i]   ?? close).toFixed(2)),
        low:    Number((quotes.low?.[i]    ?? close).toFixed(2)),
        close:  Number(close.toFixed(2)),
        volume: quotes.volume?.[i] ?? 0,
      });
    }
    return points;
  } catch {
    return [];
  }
}
