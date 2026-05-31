import { describe, expect, it } from "vitest";
import {
  bistCommodities,
  buildCommodityNarrative,
  buildCommoditySeries,
  buildCommoditySummary,
  commodityTimeframes,
} from "../client/src/lib/bistCommodities";

describe("bistCommodities", () => {
  it("contains the expected broad BIST symbol universe", () => {
    expect(bistCommodities.length).toBeGreaterThanOrEqual(35);
    expect(bistCommodities.some((item) => item.symbol === "THYAO")).toBe(true);
    expect(bistCommodities.some((item) => item.symbol === "GARAN")).toBe(true);
    expect(bistCommodities.some((item) => item.symbol === "CCOLA")).toBe(true);
  });

  it("builds deterministic chart series for all supported timeframes", () => {
    for (const timeframe of commodityTimeframes) {
      const series = buildCommoditySeries("THYAO", timeframe);
      expect(series.length).toBeGreaterThan(0);
      expect(series[0]?.close).toBeGreaterThan(0);
      expect(series[series.length - 1]?.rsi).toBeGreaterThanOrEqual(0);
      expect(series[series.length - 1]?.rsi).toBeLessThanOrEqual(100);
    }
  });

  it("produces summary and contextual narrative aligned with symbol selection", () => {
    const series = buildCommoditySeries("AKBNK", "1M");
    const summary = buildCommoditySummary("AKBNK", "1M", series);
    const narrativeEn = buildCommodityNarrative("AKBNK", "en");
    const narrativeTr = buildCommodityNarrative("AKBNK", "tr");

    expect(summary.marketCapBillionTry).toBeGreaterThan(0);
    expect(summary.price).toBeGreaterThan(0);
    expect(Number.isFinite(summary.changePct)).toBe(true);
    expect(narrativeEn.pestel).toContain("AKBNK");
    expect(narrativeTr.pestel).toContain("AKBNK");
  });
});
