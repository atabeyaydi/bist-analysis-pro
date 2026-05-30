import { describe, expect, it } from "vitest";
import { generateForecastPanels, summarizeSignalBalance } from "./bistForecast";

function buildSeries(length: number, start: number, step: number, wave = 0) {
  return Array.from({ length }, (_, index) => {
    const cyclical = wave === 0 ? 0 : Math.sin(index / 3) * wave;
    return Number((start + index * step + cyclical).toFixed(2));
  });
}

describe("bistForecast", () => {
  it("generates all configured horizons with bounded confidence values", () => {
    const daily = buildSeries(140, 100, 1.9, 2.2);
    const intraday = buildSeries(48, 250, 0.8, 1.1);

    const panels = generateForecastPanels(daily, intraday);

    expect(panels).toHaveLength(8);
    expect(panels.map((panel) => panel.horizon)).toEqual(["1h", "2h", "4h", "1d", "3d", "5d", "7d", "1m"]);

    for (const panel of panels) {
      expect(panel.confidence).toBeGreaterThanOrEqual(34);
      expect(panel.confidence).toBeLessThanOrEqual(92);
      expect(["bullish", "neutral", "bearish"]).toContain(panel.direction);
      expect(["buy_bias", "hold_bias", "reduce_bias"]).toContain(panel.action);
      expect(panel.drivers.length).toBeGreaterThan(0);
    }
  });

  it("leans constructive on a clearly rising market path", () => {
    const daily = buildSeries(160, 1000, 9.5, 5);
    const intraday = buildSeries(50, 1500, 3.5, 1.5);

    const panels = generateForecastPanels(daily, intraday);
    const summary = summarizeSignalBalance(panels);

    expect(summary.bullish).toBeGreaterThanOrEqual(summary.bearish);
    expect(summary.averageConfidence).toBeGreaterThan(45);
    expect(panels.find((panel) => panel.horizon === "1m")?.direction).not.toBe("bearish");
  });

  it("summarizes signal counts without losing panel totals", () => {
    const daily = buildSeries(180, 1200, -1.2, 8);
    const intraday = buildSeries(60, 850, -0.4, 2.5);

    const panels = generateForecastPanels(daily, intraday);
    const summary = summarizeSignalBalance(panels);

    expect(summary.bullish + summary.neutral + summary.bearish).toBe(panels.length);
    expect(summary.averageConfidence).toBeGreaterThanOrEqual(34);
    expect(summary.averageConfidence).toBeLessThanOrEqual(92);
  });

  it("throws an error when provided with empty series", () => {
    expect(() => generateForecastPanels([], [])).toThrow();
  });
});
