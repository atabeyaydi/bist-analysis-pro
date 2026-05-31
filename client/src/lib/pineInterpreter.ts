export type OHLCVPoint = {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
};

export type PlotSeries = {
  id: string;
  label: string;
  color: string;
  lineWidth: number;
  style: "line" | "area" | "histogram";
  pane: "price" | "oscillator";
  data: Array<{ index: number; value: number | null }>;
};

export type HLine = {
  id: string;
  value: number;
  color: string;
  label: string;
  pane: "price" | "oscillator";
};

export type FillBand = {
  id: string;
  series1Id: string;
  series2Id: string;
  color: string;
  pane: "price" | "oscillator";
};

export type InterpreterResult = {
  plots: PlotSeries[];
  hlines: HLine[];
  fills: FillBand[];
  errors: string[];
};

function calcEMA(src: number[], len: number): number[] {
  const k = 2 / (len + 1);
  const result: number[] = new Array(src.length).fill(NaN);
  let ema = src[0];
  result[0] = ema;
  for (let i = 1; i < src.length; i++) {
    ema = src[i] * k + ema * (1 - k);
    result[i] = ema;
  }
  return result;
}

function calcSMA(src: number[], len: number): number[] {
  return src.map((_, i) => {
    if (i < len - 1) return NaN;
    const slice = src.slice(i - len + 1, i + 1);
    return slice.reduce((a, b) => a + b, 0) / len;
  });
}

function calcRSI(src: number[], len: number): number[] {
  const result: number[] = new Array(src.length).fill(NaN);
  if (src.length < len + 1) return result;

  let avgGain = 0;
  let avgLoss = 0;
  for (let i = 1; i <= len; i++) {
    const diff = src[i] - src[i - 1];
    if (diff > 0) avgGain += diff;
    else avgLoss += Math.abs(diff);
  }
  avgGain /= len;
  avgLoss /= len;

  result[len] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);

  for (let i = len + 1; i < src.length; i++) {
    const diff = src[i] - src[i - 1];
    const gain = diff > 0 ? diff : 0;
    const loss = diff < 0 ? Math.abs(diff) : 0;
    avgGain = (avgGain * (len - 1) + gain) / len;
    avgLoss = (avgLoss * (len - 1) + loss) / len;
    result[i] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);
  }
  return result;
}

function calcMACD(
  src: number[],
  fast: number,
  slow: number,
  signal: number,
): { macd: number[]; signal_: number[]; hist: number[] } {
  const emaFast = calcEMA(src, fast);
  const emaSlow = calcEMA(src, slow);
  const macd = src.map((_, i) => emaFast[i] - emaSlow[i]);
  const sig = calcEMA(macd, signal);
  const hist = macd.map((v, i) => v - sig[i]);
  return { macd, signal_: sig, hist };
}

function calcBB(
  src: number[],
  len: number,
  mult: number,
): { upper: number[]; mid: number[]; lower: number[] } {
  const mid = calcSMA(src, len);
  const upper = mid.map((m, i) => {
    if (isNaN(m)) return NaN;
    const slice = src.slice(Math.max(0, i - len + 1), i + 1);
    const mean = slice.reduce((a, b) => a + b, 0) / slice.length;
    const variance = slice.reduce((a, b) => a + (b - mean) ** 2, 0) / slice.length;
    return m + mult * Math.sqrt(variance);
  });
  const lower = mid.map((m, i) => {
    if (isNaN(m)) return NaN;
    const slice = src.slice(Math.max(0, i - len + 1), i + 1);
    const mean = slice.reduce((a, b) => a + b, 0) / slice.length;
    const variance = slice.reduce((a, b) => a + (b - mean) ** 2, 0) / slice.length;
    return m - mult * Math.sqrt(variance);
  });
  return { upper, mid, lower };
}

function calcVWAP(candles: OHLCVPoint[]): number[] {
  let cumTPV = 0;
  let cumVol = 0;
  return candles.map((c) => {
    const tp = (c.high + c.low + c.close) / 3;
    cumTPV += tp * c.volume;
    cumVol += c.volume;
    return cumVol === 0 ? tp : cumTPV / cumVol;
  });
}

function calcATR(candles: OHLCVPoint[], len: number): number[] {
  const tr = candles.map((c, i) => {
    if (i === 0) return c.high - c.low;
    const prev = candles[i - 1];
    return Math.max(c.high - c.low, Math.abs(c.high - prev.close), Math.abs(c.low - prev.close));
  });
  return calcEMA(tr, len);
}

function calcStochastic(
  candles: OHLCVPoint[],
  kLen: number,
  dLen: number,
): { k: number[]; d: number[] } {
  const k = candles.map((_, i) => {
    if (i < kLen - 1) return NaN;
    const slice = candles.slice(i - kLen + 1, i + 1);
    const lowest = Math.min(...slice.map((c) => c.low));
    const highest = Math.max(...slice.map((c) => c.high));
    if (highest === lowest) return 50;
    return ((candles[i].close - lowest) / (highest - lowest)) * 100;
  });
  const d = calcSMA(k.map((v) => (isNaN(v) ? 0 : v)), dLen);
  return { k, d };
}

function crossover(a: number[], b: number[]): boolean[] {
  return a.map((v, i) => {
    if (i === 0) return false;
    return a[i - 1] <= b[i - 1] && v > b[i];
  });
}

function crossunder(a: number[], b: number[]): boolean[] {
  return a.map((v, i) => {
    if (i === 0) return false;
    return a[i - 1] >= b[i - 1] && v < b[i];
  });
}

function toPlotData(series: number[]): Array<{ index: number; value: number | null }> {
  return series.map((v, i) => ({ index: i, value: isNaN(v) ? null : v }));
}

type PlotCall = {
  series: number[];
  varName: string;
  label: string;
  color: string;
  lineWidth: number;
  style: "line" | "area" | "histogram";
  pane: "price" | "oscillator";
};

type HLineCall = {
  value: number;
  color: string;
  label: string;
  pane: "price" | "oscillator";
};

type FillCall = {
  series1Name: string;
  series2Name: string;
  color: string;
  pane: "price" | "oscillator";
};

const PINE_COLORS: Record<string, string> = {
  blue: "#3b82f6",
  cyan: "#00d4ff",
  green: "#22c55e",
  red: "#ef4444",
  yellow: "#eab308",
  orange: "#f97316",
  purple: "#7c3aed",
  white: "#ffffff",
  gray: "#6b7280",
  lime: "#84cc16",
  teal: "#14b8a6",
};

function resolveColor(raw: string): string {
  const trimmed = raw.trim().replace(/['"]/g, "");
  return PINE_COLORS[trimmed.toLowerCase()] ?? (trimmed.startsWith("#") ? trimmed : "#00d4ff");
}

export function interpretPine(code: string, candles: OHLCVPoint[]): InterpreterResult {
  if (!candles || candles.length === 0) {
    return { plots: [], hlines: [], fills: [], errors: ["No candle data provided"] };
  }

  const errors: string[] = [];
  const plotCalls: PlotCall[] = [];
  const hlineCalls: HLineCall[] = [];

  const closes = candles.map((c) => c.close);
  const highs = candles.map((c) => c.high);
  const lows = candles.map((c) => c.low);
  const volumes = candles.map((c) => c.volume);

  const variables: Record<string, number[] | boolean[]> = {
    close: closes,
    open: candles.map((c) => c.open),
    high: highs,
    low: lows,
    volume: volumes,
    hl2: candles.map((c) => (c.high + c.low) / 2),
    hlc3: candles.map((c) => (c.high + c.low + c.close) / 3),
    ohlc4: candles.map((c) => (c.open + c.high + c.low + c.close) / 4),
  };

  let currentPane: "price" | "oscillator" = "price";

  function getSrc(name: string): number[] {
    const v = variables[name.trim()];
    if (Array.isArray(v) && typeof v[0] === "number") return v as number[];
    return closes;
  }

  function evalExpr(expr: string): number[] | null {
    const trimmed = expr.trim();

    if (variables[trimmed] !== undefined) {
      return getSrc(trimmed);
    }

    const emaMatch = trimmed.match(/^ema\s*\(([^,]+),\s*(\d+)\)$/i);
    if (emaMatch) return calcEMA(getSrc(emaMatch[1]), parseInt(emaMatch[2]));

    const smaMatch = trimmed.match(/^sma\s*\(([^,]+),\s*(\d+)\)$/i);
    if (smaMatch) return calcSMA(getSrc(smaMatch[1]), parseInt(smaMatch[2]));

    const rsiMatch = trimmed.match(/^rsi\s*\(([^,]+),\s*(\d+)\)$/i);
    if (rsiMatch) return calcRSI(getSrc(rsiMatch[1]), parseInt(rsiMatch[2]));

    const atrMatch = trimmed.match(/^atr\s*\((\d+)\)$/i);
    if (atrMatch) return calcATR(candles, parseInt(atrMatch[1]));

    const vwapMatch = trimmed.match(/^vwap\s*\(([^)]*)\)$/i);
    if (vwapMatch) return calcVWAP(candles);

    const macdMatch = trimmed.match(/^macd(?:Line)?\s*\(([^,]+),\s*(\d+),\s*(\d+),\s*(\d+)\)$/i);
    if (macdMatch) {
      const res = calcMACD(getSrc(macdMatch[1]), parseInt(macdMatch[2]), parseInt(macdMatch[3]), parseInt(macdMatch[4]));
      return res.macd;
    }

    const bbUpperMatch = trimmed.match(/^bb(?:Upper)?\s*\(([^,]+),\s*(\d+),\s*([\d.]+)\)$/i);
    if (bbUpperMatch) {
      return calcBB(getSrc(bbUpperMatch[1]), parseInt(bbUpperMatch[2]), parseFloat(bbUpperMatch[3])).upper;
    }

    const numMatch = trimmed.match(/^([\d.]+)$/);
    if (numMatch) {
      const val = parseFloat(numMatch[1]);
      return new Array(candles.length).fill(val);
    }

    return null;
  }

  const fillCalls: FillCall[] = [];

  const lines = code.split("\n").map((l) => l.trim()).filter((l) => l.length > 0);

  for (const line of lines) {
    try {
      // Directive comments — must be checked BEFORE stripping regular comments
      if (line.startsWith("//")) {
        const oscMatch = line.match(/^\/\/\s*@pane\s*oscillator/i);
        if (oscMatch) { currentPane = "oscillator"; continue; }
        const priceMatch = line.match(/^\/\/\s*@pane\s*price/i);
        if (priceMatch) { currentPane = "price"; continue; }
        // Skip all other comment lines
        continue;
      }

      const assignMatch = line.match(/^(\w+)\s*=\s*(.+)$/);

      if (assignMatch && !line.startsWith("plot") && !line.startsWith("hline")) {
        const varName = assignMatch[1].trim();
        const expr = assignMatch[2].trim();

        if (expr.match(/^ema\s*\(/i)) variables[varName] = evalExpr(expr) ?? closes;
        else if (expr.match(/^sma\s*\(/i)) variables[varName] = evalExpr(expr) ?? closes;
        else if (expr.match(/^rsi\s*\(/i)) variables[varName] = evalExpr(expr) ?? closes;
        else if (expr.match(/^atr\s*\(/i)) variables[varName] = evalExpr(expr) ?? closes;
        else if (expr.match(/^vwap\s*\(/i)) variables[varName] = evalExpr(expr) ?? closes;
        else if (expr.match(/^macd\s*\(/i)) {
          const macdM = expr.match(/^macd\s*\(([^,]+),\s*(\d+),\s*(\d+),\s*(\d+)\)$/i);
          if (macdM) {
            const res = calcMACD(getSrc(macdM[1]), parseInt(macdM[2]), parseInt(macdM[3]), parseInt(macdM[4]));
            variables[varName + "_macd"] = res.macd;
            variables[varName + "_signal"] = res.signal_;
            variables[varName + "_hist"] = res.hist;
            variables[varName] = res.macd;
          }
        } else if (expr.match(/^bb\s*\(/i)) {
          const bbM = expr.match(/^bb\s*\(([^,]+),\s*(\d+),\s*([\d.]+)\)$/i);
          if (bbM) {
            const res = calcBB(getSrc(bbM[1]), parseInt(bbM[2]), parseFloat(bbM[3]));
            variables[varName + "_upper"] = res.upper;
            variables[varName + "_mid"] = res.mid;
            variables[varName + "_lower"] = res.lower;
            variables[varName] = res.upper;
          }
        } else if (expr.match(/^stoch\s*\(/i)) {
          const stM = expr.match(/^stoch\s*\((\d+),\s*(\d+)\)$/i);
          if (stM) {
            const res = calcStochastic(candles, parseInt(stM[1]), parseInt(stM[2]));
            variables[varName + "_k"] = res.k;
            variables[varName + "_d"] = res.d;
            variables[varName] = res.k;
          }
        } else if (expr.match(/^crossover\s*\(/i)) {
          const coM = expr.match(/^crossover\s*\(([^,]+),\s*([^)]+)\)$/i);
          if (coM) variables[varName] = crossover(getSrc(coM[1]), getSrc(coM[2]));
        } else if (expr.match(/^crossunder\s*\(/i)) {
          const cuM = expr.match(/^crossunder\s*\(([^,]+),\s*([^)]+)\)$/i);
          if (cuM) variables[varName] = crossunder(getSrc(cuM[1]), getSrc(cuM[2]));
        } else {
          const result = evalExpr(expr);
          if (result) variables[varName] = result;
        }
        continue;
      }

      const plotMatch = line.match(/^plot\s*\(([^,)]+)(?:,([^)]*))?\)/i);
      if (plotMatch) {
        const seriesName = plotMatch[1].trim();
        const optStr = plotMatch[2] ?? "";

        const series = getSrc(seriesName);

        const titleM = optStr.match(/title\s*=\s*["']([^"']+)["']/i);
        const colorM = optStr.match(/color\s*=\s*(color\.\w+|#[0-9a-fA-F]+|[\w]+)/i);
        const widthM = optStr.match(/linewidth\s*=\s*(\d+)/i);
        const styleM = optStr.match(/style\s*=\s*plot\.style_(\w+)/i);

        const label = titleM ? titleM[1] : seriesName;
        const color = colorM ? resolveColor(colorM[1].replace("color.", "")) : "#00d4ff";
        const lineWidth = widthM ? parseInt(widthM[1]) : 2;
        const style: "line" | "area" | "histogram" =
          styleM?.[1] === "area" ? "area" : styleM?.[1] === "histogram" ? "histogram" : "line";

        plotCalls.push({ series, varName: seriesName, label, color, lineWidth, style, pane: currentPane });
        continue;
      }

      const hlineMatch = line.match(/^hline\s*\(([^,)]+)(?:,([^)]*))?\)/i);
      if (hlineMatch) {
        const val = parseFloat(hlineMatch[1]);
        const optStr = hlineMatch[2] ?? "";
        const colorM = optStr.match(/color\s*=\s*(color\.\w+|#[0-9a-fA-F]+|[\w]+)/i);
        const titleM = optStr.match(/title\s*=\s*["']([^"']+)["']/i);
        const color = colorM ? resolveColor(colorM[1].replace("color.", "")) : "#6b7280";
        const label = titleM ? titleM[1] : String(val);
        if (!isNaN(val)) {
          hlineCalls.push({ value: val, color, label, pane: currentPane });
        }
        continue;
      }

      // fill(series1, series2, color?) — creates a shaded band between two plotted series
      const fillMatch = line.match(/^fill\s*\(([^,]+),\s*([^,)]+)(?:,([^)]*))?\)/i);
      if (fillMatch) {
        const s1 = fillMatch[1].trim();
        const s2 = fillMatch[2].trim();
        const optStr = fillMatch[3] ?? "";
        const colorM = optStr.match(/color\s*=\s*(color\.\w+|#[0-9a-fA-F]+|[\w]+)/i)
          ?? optStr.trim().match(/^(color\.\w+|#[0-9a-fA-F]+|[\w]+)$/i);
        const color = colorM ? resolveColor(colorM[1].replace("color.", "")) : "#00d4ff";
        fillCalls.push({ series1Name: s1, series2Name: s2, color, pane: currentPane });
        continue;
      }

    } catch (err) {
      errors.push(`Line "${line}": ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  const plots: PlotSeries[] = plotCalls.map((p, i) => ({
    id: `plot_${i}`,
    label: p.label,
    color: p.color,
    lineWidth: p.lineWidth,
    style: p.style,
    pane: p.pane,
    data: toPlotData(p.series),
  }));

  const hlines: HLine[] = hlineCalls.map((h, i) => ({
    id: `hline_${i}`,
    value: h.value,
    color: h.color,
    label: h.label,
    pane: h.pane,
  }));

  // Resolve fill() references: match by variable name (primary) then by display label (fallback)
  const fills: FillBand[] = fillCalls.map((f, i) => {
    const resolveId = (name: string): string => {
      const byVarName = plotCalls.findIndex(p => p.varName === name);
      if (byVarName >= 0) return `plot_${byVarName}`;
      const byLabel = plots.findIndex(p => p.label === name);
      if (byLabel >= 0) return plots[byLabel].id;
      return `plot_0`; // safe fallback
    };
    return {
      id: `fill_${i}`,
      series1Id: resolveId(f.series1Name),
      series2Id: resolveId(f.series2Name),
      color: f.color,
      pane: f.pane,
    };
  });

  return { plots, hlines, fills, errors };
}

export function buildIndicatorSnippet(
  indicator: string,
  params: Record<string, number>,
): string {
  switch (indicator) {
    case "EMA":
      return `ema_line = ema(close, ${params.length ?? 20})\nplot(ema_line, title="EMA ${params.length ?? 20}", color=cyan, linewidth=2)`;
    case "RSI":
      return `// @pane oscillator\nrsi_val = rsi(close, ${params.length ?? 14})\nplot(rsi_val, title="RSI", color=green, linewidth=2)\nhline(70, color=red, title="OB")\nhline(30, color=green, title="OS")`;
    case "MACD":
      return `// @pane oscillator\nmacd_data = macd(close, ${params.fast ?? 12}, ${params.slow ?? 26}, ${params.signal ?? 9})\nplot(macd_data_macd, title="MACD", color=cyan, linewidth=2)\nplot(macd_data_signal, title="Signal", color=orange, linewidth=1)\nplot(macd_data_hist, title="Hist", color=purple, style=plot.style_histogram)`;
    case "BB":
      return `bb_data = bb(close, ${params.length ?? 20}, ${params.mult ?? 2})\nplot(bb_data_upper, title="BB Upper", color=blue, linewidth=1)\nplot(bb_data_mid, title="BB Mid", color=yellow, linewidth=1)\nplot(bb_data_lower, title="BB Lower", color=blue, linewidth=1)`;
    case "VWAP":
      return `vwap_line = vwap(close)\nplot(vwap_line, title="VWAP", color=purple, linewidth=2)`;
    case "ATR":
      return `// @pane oscillator\natr_val = atr(${params.length ?? 14})\nplot(atr_val, title="ATR ${params.length ?? 14}", color=orange, linewidth=2)`;
    case "Stochastic":
      return `// @pane oscillator\nstoch_data = stoch(${params.kLength ?? 14}, ${params.dLength ?? 3})\nplot(stoch_data_k, title="%K", color=cyan, linewidth=2)\nplot(stoch_data_d, title="%D", color=orange, linewidth=1)\nhline(80, color=red, title="OB")\nhline(20, color=green, title="OS")`;
    default:
      return "";
  }
}
