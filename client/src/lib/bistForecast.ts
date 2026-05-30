export type ForecastDirection = "bullish" | "neutral" | "bearish";
export type ForecastAction = "buy_bias" | "hold_bias" | "reduce_bias";
export type ForecastHorizonKey =
  | "1h"
  | "2h"
  | "4h"
  | "1d"
  | "3d"
  | "5d"
  | "7d"
  | "1m";

export type ForecastPanel = {
  horizon: ForecastHorizonKey;
  direction: ForecastDirection;
  action: ForecastAction;
  confidence: number;
  score: number;
  trendScore: number;
  momentumScore: number;
  meanReversionScore: number;
  volatilityPenalty: number;
  riskLevel: "low" | "moderate" | "high";
  drivers: string[];
};

type HorizonConfig = {
  horizon: ForecastHorizonKey;
  source: "intraday" | "daily";
  fast: number;
  slow: number;
  rsi: number;
  meanWindow: number;
  volWindow: number;
  bias: number;
};

const HORIZONS: HorizonConfig[] = [
  {
    horizon: "1h",
    source: "intraday",
    fast: 3,
    slow: 8,
    rsi: 6,
    meanWindow: 8,
    volWindow: 8,
    bias: 1.05,
  },
  {
    horizon: "2h",
    source: "intraday",
    fast: 4,
    slow: 10,
    rsi: 7,
    meanWindow: 10,
    volWindow: 10,
    bias: 1.0,
  },
  {
    horizon: "4h",
    source: "intraday",
    fast: 5,
    slow: 13,
    rsi: 8,
    meanWindow: 12,
    volWindow: 12,
    bias: 0.95,
  },
  {
    horizon: "1d",
    source: "daily",
    fast: 5,
    slow: 13,
    rsi: 8,
    meanWindow: 10,
    volWindow: 10,
    bias: 1.0,
  },
  {
    horizon: "3d",
    source: "daily",
    fast: 8,
    slow: 21,
    rsi: 10,
    meanWindow: 15,
    volWindow: 14,
    bias: 1.0,
  },
  {
    horizon: "5d",
    source: "daily",
    fast: 10,
    slow: 26,
    rsi: 12,
    meanWindow: 20,
    volWindow: 18,
    bias: 0.96,
  },
  {
    horizon: "7d",
    source: "daily",
    fast: 12,
    slow: 34,
    rsi: 14,
    meanWindow: 24,
    volWindow: 20,
    bias: 0.93,
  },
  {
    horizon: "1m",
    source: "daily",
    fast: 16,
    slow: 48,
    rsi: 18,
    meanWindow: 30,
    volWindow: 24,
    bias: 0.9,
  },
];

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function average(values: number[]) {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function getReturns(series: number[]) {
  const returns: number[] = [];
  for (let index = 1; index < series.length; index += 1) {
    const previous = series[index - 1];
    const current = series[index];
    if (previous === 0) continue;
    returns.push((current - previous) / previous);
  }
  return returns;
}

function movingAverage(series: number[], window: number) {
  const slice = series.slice(-window);
  return average(slice);
}

function ema(series: number[], window: number) {
  const smoothing = 2 / (window + 1);
  let current = series[0];
  for (let index = 1; index < series.length; index += 1) {
    current = series[index] * smoothing + current * (1 - smoothing);
  }
  return current;
}

function standardDeviation(values: number[]) {
  const mean = average(values);
  const variance = average(values.map(value => (value - mean) ** 2));
  return Math.sqrt(variance);
}

function rsi(series: number[], window: number) {
  const relevant = series.slice(-(window + 1));
  let gains = 0;
  let losses = 0;
  for (let index = 1; index < relevant.length; index += 1) {
    const delta = relevant[index] - relevant[index - 1];
    if (delta >= 0) gains += delta;
    else losses += Math.abs(delta);
  }
  const avgGain = gains / window;
  const avgLoss = losses / window || 0.0001;
  const relativeStrength = avgGain / avgLoss;
  return 100 - 100 / (1 + relativeStrength);
}

function buildDrivers(
  trendScore: number,
  momentumScore: number,
  meanReversionScore: number,
  volatilityPenalty: number
) {
  const drivers: string[] = [];

  if (trendScore > 0.2) drivers.push("trend_up");
  if (trendScore < -0.2) drivers.push("trend_down");
  if (momentumScore > 0.18) drivers.push("momentum_positive");
  if (momentumScore < -0.18) drivers.push("momentum_negative");
  if (meanReversionScore > 0.12) drivers.push("reversion_support");
  if (meanReversionScore < -0.12) drivers.push("reversion_stretched");
  if (volatilityPenalty > 0.35) drivers.push("volatility_high");
  if (drivers.length === 0) drivers.push("mixed_signals");

  return drivers;
}

function evaluateSeries(
  series: number[],
  config: HorizonConfig
): ForecastPanel {
  if (
    series.length <
    Math.max(config.slow, config.volWindow, config.meanWindow) + 2
  ) {
    throw new Error(`Insufficient series length for horizon ${config.horizon}`);
  }

  const fastEma = ema(series.slice(-(config.fast * 4)), config.fast);
  const slowEma = ema(series.slice(-(config.slow * 4)), config.slow);
  const latest = series[series.length - 1];
  const mean = movingAverage(series, config.meanWindow);
  const momentum = rsi(series, config.rsi);
  const returns = getReturns(series).slice(-config.volWindow);
  const volatility = standardDeviation(returns);
  const zScore = (latest - mean) / (mean || 1);

  const trendScore = clamp(
    ((fastEma - slowEma) / latest) * 24 * config.bias,
    -1,
    1
  );
  const momentumScore = clamp(((momentum - 50) / 50) * config.bias, -1, 1);
  const meanReversionScore = clamp(-zScore * 3 * (2 - config.bias), -1, 1);
  const volatilityPenalty = clamp(volatility * 40, 0, 1);

  const compositeScore = clamp(
    trendScore * 0.45 +
      momentumScore * 0.3 +
      meanReversionScore * 0.15 -
      volatilityPenalty * 0.22,
    -1,
    1
  );

  const direction: ForecastDirection =
    compositeScore > 0.12
      ? "bullish"
      : compositeScore < -0.12
        ? "bearish"
        : "neutral";
  const action: ForecastAction =
    direction === "bullish"
      ? "buy_bias"
      : direction === "bearish"
        ? "reduce_bias"
        : "hold_bias";

  const driverAgreement = [
    trendScore,
    momentumScore,
    meanReversionScore,
  ].filter(value => Math.abs(value) > 0.15).length;
  const confidence = clamp(
    Math.round(
      (Math.abs(compositeScore) * 62 +
        driverAgreement * 9 +
        (1 - volatilityPenalty) * 18 +
        8) *
        10
    ) / 10,
    34,
    92
  );

  const riskLevel =
    volatilityPenalty > 0.5
      ? "high"
      : volatilityPenalty > 0.28
        ? "moderate"
        : "low";

  return {
    horizon: config.horizon,
    direction,
    action,
    confidence,
    score: Math.round(compositeScore * 1000) / 1000,
    trendScore: Math.round(trendScore * 1000) / 1000,
    momentumScore: Math.round(momentumScore * 1000) / 1000,
    meanReversionScore: Math.round(meanReversionScore * 1000) / 1000,
    volatilityPenalty: Math.round(volatilityPenalty * 1000) / 1000,
    riskLevel,
    drivers: buildDrivers(
      trendScore,
      momentumScore,
      meanReversionScore,
      volatilityPenalty
    ),
  };
}

export function generateForecastPanels(
  dailySeries: number[],
  intradaySeries: number[]
) {
  const cleanDaily = dailySeries.filter(value => Number.isFinite(value));
  const cleanIntraday = intradaySeries.filter(value => Number.isFinite(value));

  return HORIZONS.map(config =>
    evaluateSeries(
      config.source === "intraday" ? cleanIntraday : cleanDaily,
      config
    )
  );
}

export function summarizeSignalBalance(panels: ForecastPanel[]) {
  const bullish = panels.filter(panel => panel.direction === "bullish").length;
  const bearish = panels.filter(panel => panel.direction === "bearish").length;
  const neutral = panels.filter(panel => panel.direction === "neutral").length;
  const averageConfidence =
    Math.round((average(panels.map(panel => panel.confidence)) || 0) * 10) / 10;

  return {
    bullish,
    bearish,
    neutral,
    averageConfidence,
  };
}
