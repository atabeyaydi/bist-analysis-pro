import { readFileSync, writeFileSync } from "node:fs";

type QuoteSeries = {
  close?: Array<number | null>;
  volume?: Array<number | null>;
};

type ChartPayload = {
  chart?: {
    result?: Array<{
      timestamp?: number[];
      indicators?: {
        quote?: QuoteSeries[];
      };
    }>;
  };
};

function toMonthLabel(timestamp: number) {
  return new Date(timestamp * 1000).toLocaleDateString("en-US", {
    month: "short",
    year: "2-digit",
    timeZone: "UTC",
  });
}

function round(value: number) {
  return Math.round(value * 100) / 100;
}

const raw = JSON.parse(
  readFileSync(
    "/home/ubuntu/bist-analysis-pro/research/bist_yahoo_chart_data.json",
    "utf8"
  )
) as Record<string, ChartPayload>;

const daily = raw.bist100_1y_1d.chart?.result?.[0];
const hourly = raw.bist100_5d_60m.chart?.result?.[0];

if (!daily || !hourly) {
  throw new Error("Expected daily and hourly BIST data to exist.");
}

const dailyTimestamps = daily.timestamp ?? [];
const dailyCloses = daily.indicators?.quote?.[0]?.close ?? [];
const monthlyMap = new Map<string, { month: string; close: number }>();

for (let index = 0; index < dailyTimestamps.length; index += 1) {
  const timestamp = dailyTimestamps[index];
  const close = dailyCloses[index];
  if (!timestamp || typeof close !== "number") continue;
  monthlyMap.set(toMonthLabel(timestamp), {
    month: toMonthLabel(timestamp),
    close: round(close),
  });
}

const historicalPerformance = Array.from(monthlyMap.values());

const recentHourly = (hourly.timestamp ?? [])
  .map((timestamp, index) => {
    const close = hourly.indicators?.quote?.[0]?.close?.[index];
    if (!timestamp || typeof close !== "number") return null;
    return {
      time: new Date(timestamp * 1000).toLocaleString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        day: "2-digit",
        month: "short",
        timeZone: "UTC",
      }),
      close: round(close),
    };
  })
  .filter((item): item is { time: string; close: number } => Boolean(item));

const forecastSeries = dailyCloses
  .filter((value): value is number => typeof value === "number")
  .map(round);

const source = `export const historicalPerformance = ${JSON.stringify(historicalPerformance, null, 2)} as const;\n\nexport const recentHourlyPerformance = ${JSON.stringify(recentHourly, null, 2)} as const;\n\nexport const forecastSeries = ${JSON.stringify(forecastSeries, null, 2)} as const;\n`;

writeFileSync(
  "/home/ubuntu/bist-analysis-pro/client/src/lib/bistMarketData.ts",
  source
);
