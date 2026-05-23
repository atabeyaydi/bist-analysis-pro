import { readFileSync, writeFileSync } from "node:fs";

type ChartResponse = {
  chart?: {
    result?: Array<{
      meta?: Record<string, unknown>;
      timestamp?: number[];
      indicators?: {
        quote?: Array<{
          open?: Array<number | null>;
          high?: Array<number | null>;
          low?: Array<number | null>;
          close?: Array<number | null>;
          volume?: Array<number | null>;
        }>;
        adjclose?: Array<{
          adjclose?: Array<number | null>;
        }>;
      };
    }>;
  };
};

function getSeriesSummary(name: string, payload: ChartResponse) {
  const result = payload.chart?.result?.[0];
  const meta = result?.meta ?? {};
  const timestamps = result?.timestamp ?? [];
  const quote = result?.indicators?.quote?.[0] ?? {};
  const closes = (quote.close ?? []).filter(
    (value): value is number => typeof value === "number"
  );
  const volumes = (quote.volume ?? []).filter(
    (value): value is number => typeof value === "number"
  );

  const latestClose = closes.length ? closes[closes.length - 1] : null;
  const firstClose = closes.length ? closes[0] : null;
  const percentChange =
    latestClose !== null && firstClose !== null && firstClose !== 0
      ? ((latestClose - firstClose) / firstClose) * 100
      : null;

  return {
    name,
    pointCount: timestamps.length,
    latestClose,
    firstClose,
    percentChange,
    latestVolume: volumes.length ? volumes[volumes.length - 1] : null,
    currency: meta.currency ?? null,
    exchangeName: meta.exchangeName ?? null,
    symbol: meta.symbol ?? null,
    regularMarketPrice: meta.regularMarketPrice ?? null,
    chartPreviousClose: meta.chartPreviousClose ?? null,
    fiftyTwoWeekHigh: meta.fiftyTwoWeekHigh ?? null,
    fiftyTwoWeekLow: meta.fiftyTwoWeekLow ?? null,
  };
}

const raw = readFileSync(
  "/home/ubuntu/bist-analysis-pro/research/bist_yahoo_chart_data.json",
  "utf8"
);
const data = JSON.parse(raw) as Record<string, ChartResponse>;
const summary = Object.fromEntries(
  Object.entries(data).map(([name, payload]) => [
    name,
    getSeriesSummary(name, payload),
  ])
);

writeFileSync(
  "/home/ubuntu/bist-analysis-pro/research/bist_yahoo_chart_summary.json",
  JSON.stringify(summary, null, 2)
);
