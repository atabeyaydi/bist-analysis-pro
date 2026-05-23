import { useMemo, useState } from "react";
import {
  type Locale,
  pageCopy,
  sectorBreakdown,
  pestelCards,
  recommendations,
} from "@/lib/bistContent";
import { forecastSeries, recentHourlyPerformance } from "@/lib/bistMarketData";
import {
  generateForecastPanels,
  summarizeSignalBalance,
} from "@/lib/bistForecast";

const horizonMoveMultipliers = {
  "1h": 0.6,
  "2h": 0.9,
  "4h": 1.2,
  "1d": 1.7,
  "3d": 2.6,
  "5d": 3.4,
  "7d": 4.2,
  "1m": 6.8,
} as const;

export type HorizonType = "1h" | "2h" | "4h" | "1d" | "3d" | "5d" | "7d" | "1m";

export function useHomeData() {
  const [locale, setLocale] = useState<Locale>("en");
  const [selectedHorizon, setSelectedHorizon] = useState<HorizonType>("3d");
  const copy = pageCopy[locale];

  const forecastPanels = useMemo(
    () =>
      generateForecastPanels(
        Array.from(forecastSeries),
        recentHourlyPerformance.map(item => item.close)
      ),
    []
  );

  const forecastSummary = useMemo(
    () => summarizeSignalBalance(forecastPanels),
    [forecastPanels]
  );

  const localizedSectorData = useMemo(
    () =>
      sectorBreakdown.map(item => ({
        name: item.name[locale],
        value: item.value,
      })),
    [locale]
  );

  const localizedPestel = useMemo(
    () =>
      pestelCards.map(card => ({
        ...card,
        title: card.title[locale],
        insights: card.insights[locale],
      })),
    [locale]
  );

  const localizedRecommendations = useMemo(
    () =>
      recommendations.map(item => ({
        ...item,
        title: item.title[locale],
        body: item.body[locale],
      })),
    [locale]
  );

  const selectedPanel = useMemo(
    () =>
      forecastPanels.find(panel => panel.horizon === selectedHorizon) ??
      forecastPanels[0],
    [forecastPanels, selectedHorizon]
  );

  const latestIndexLevel = useMemo(
    () =>
      recentHourlyPerformance[recentHourlyPerformance.length - 1]?.close ??
      Array.from(forecastSeries).at(-1) ??
      0,
    []
  );

  const projectedMovePct = useMemo(
    () =>
      Number(
        (
          selectedPanel.score * horizonMoveMultipliers[selectedPanel.horizon]
        ).toFixed(2)
      ),
    [selectedPanel]
  );

  const projectedIndexLevel = useMemo(
    () => Number((latestIndexLevel * (1 + projectedMovePct / 100)).toFixed(2)),
    [latestIndexLevel, projectedMovePct]
  );

  const indicatorPanels = useMemo(
    () => [
      {
        title: locale === "en" ? "Trend / EMA" : "Trend / EMA",
        value: `${Math.round((selectedPanel.trendScore + 1) * 50)} / 100`,
        body:
          locale === "en"
            ? "Fast-vs-slow directional bias"
            : "Hızlı ve yavaş ortalama yön eğilimi",
      },
      {
        title: locale === "en" ? "Momentum / RSI" : "Momentum / RSI",
        value: `${Math.round((selectedPanel.momentumScore + 1) * 50)} / 100`,
        body:
          locale === "en"
            ? "Momentum strength around neutral zone"
            : "Nötr bölge etrafında momentum gücü",
      },
      {
        title: locale === "en" ? "Mean reversion" : "Ortalamaya dönüş",
        value: `${Math.round((selectedPanel.meanReversionScore + 1) * 50)} / 100`,
        body:
          locale === "en"
            ? "Stretch vs equilibrium pressure"
            : "Dengeye göre gerilim ve dönüş baskısı",
      },
      {
        title: locale === "en" ? "Volatility" : "Oynaklık",
        value: `${Math.round(selectedPanel.volatilityPenalty * 100)} / 100`,
        body:
          locale === "en"
            ? "Volatility penalty within confidence model"
            : "Güven modelindeki oynaklık cezası",
      },
    ],
    [locale, selectedPanel]
  );

  return {
    locale,
    setLocale,
    selectedHorizon,
    setSelectedHorizon,
    copy,
    forecastPanels,
    forecastSummary,
    localizedSectorData,
    localizedPestel,
    localizedRecommendations,
    selectedPanel,
    projectedMovePct,
    projectedIndexLevel,
    indicatorPanels,
  };
}
