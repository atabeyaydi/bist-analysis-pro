import { IndicatorStudio } from "@/components/IndicatorStudio";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { trpc } from "@/lib/trpc";
import type { InterpreterResult, OHLCVPoint } from "@/lib/pineInterpreter";
import {
  AlertTriangle,
  ArrowLeft,
  BarChart2,
  RefreshCw,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { useParams, useLocation } from "wouter";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Customized,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type Timeframe = "1D" | "1W" | "1M" | "3M" | "1Y";

const TIMEFRAMES: Timeframe[] = ["1D", "1W", "1M", "3M", "1Y"];
const gridColor = "rgba(148,163,184,0.07)";
const indicatorColors = [
  "#00d4ff", "#7c3aed", "#22c55e", "#f97316", "#3b82f6",
  "#a78bfa", "#34d399", "#fb923c", "#60a5fa", "#4ade80",
];

function fmtPrice(v: number | null | undefined): string {
  if (v == null) return "—";
  return v.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function fmtVol(v: number | null | undefined): string {
  if (v == null) return "—";
  if (v >= 1_000_000_000) return `${(v / 1_000_000_000).toFixed(2)}B`;
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M`;
  if (v >= 1_000) return `${(v / 1_000).toFixed(0)}K`;
  return String(v);
}

type ChartPoint = Record<string, string | number | null> & {
  label: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
};

function buildChartData(
  history: OHLCVPoint[],
  indicatorResult: InterpreterResult,
): ChartPoint[] {
  const base: ChartPoint[] = history.map((h) => ({
    label: h.date,
    open: h.open,
    high: h.high,
    low: h.low,
    close: h.close,
    volume: h.volume,
  }));
  for (const plot of indicatorResult.plots) {
    for (const pt of plot.data) {
      if (pt.index < base.length) {
        base[pt.index][plot.id] = pt.value;
      }
    }
  }
  return base;
}

type CandleLayerProps = {
  xAxisMap?: Record<string, { scale: ((v: string) => number | undefined) & { bandwidth?: () => number } }>;
  yAxisMap?: Record<string, { scale: (v: number) => number }>;
  data?: ChartPoint[];
};

function CandlestickLayer({ xAxisMap, yAxisMap, data }: CandleLayerProps) {
  if (!xAxisMap || !yAxisMap || !data || data.length === 0) return null;

  const xAxis = Object.values(xAxisMap)[0];
  const yAxis = Object.values(yAxisMap)[0];
  if (!xAxis?.scale || !yAxis?.scale) return null;

  const xScale = xAxis.scale;
  const yScale = yAxis.scale;
  const bandwidth = typeof xScale.bandwidth === "function" ? xScale.bandwidth() : 12;

  return (
    <g>
      {data.map((point, i) => {
        const { open, high, low, close, label } = point;
        if (
          typeof open !== "number" ||
          typeof high !== "number" ||
          typeof low !== "number" ||
          typeof close !== "number"
        )
          return null;

        const xPos = xScale(label as string);
        if (xPos === undefined) return null;

        const highY = yScale(high);
        const lowY = yScale(low);
        const openY = yScale(open);
        const closeY = yScale(close);

        const isGreen = close >= open;
        const color = isGreen ? "#22c55e" : "#ef4444";

        const barW = Math.max(bandwidth * 0.65, 3);
        const barX = xPos + (bandwidth - barW) / 2;
        const centerX = xPos + bandwidth / 2;

        const bodyTop = Math.min(openY, closeY);
        const bodyH = Math.max(Math.abs(closeY - openY), 1);

        return (
          <g key={i}>
            <line
              x1={centerX}
              y1={highY}
              x2={centerX}
              y2={lowY}
              stroke={color}
              strokeWidth={1.5}
            />
            <rect
              x={barX}
              y={bodyTop}
              width={barW}
              height={bodyH}
              fill={color}
              fillOpacity={isGreen ? 0.75 : 1}
              stroke={color}
              strokeWidth={0.5}
            />
          </g>
        );
      })}
    </g>
  );
}

function OHLCTooltip({ active, payload }: { active?: boolean; payload?: { payload: ChartPoint }[] }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  const isGreen = d.close >= d.open;
  return (
    <div
      style={{
        backgroundColor: "#060e1b",
        border: "1px solid rgba(0,212,255,0.2)",
        borderRadius: 12,
        padding: "10px 14px",
        fontSize: 11,
        fontFamily: "monospace",
      }}
    >
      <p style={{ color: "#94a3b8", marginBottom: 6 }}>{d.label}</p>
      {[
        ["O", d.open],
        ["H", d.high],
        ["L", d.low],
        ["C", d.close],
      ].map(([k, v]) => (
        <div key={String(k)} style={{ display: "flex", justifyContent: "space-between", gap: 16 }}>
          <span style={{ color: "#64748b" }}>{k}</span>
          <span style={{ color: isGreen ? "#22c55e" : "#ef4444" }}>{fmtPrice(v as number)}</span>
        </div>
      ))}
      <div style={{ display: "flex", justifyContent: "space-between", gap: 16, marginTop: 4 }}>
        <span style={{ color: "#64748b" }}>Vol</span>
        <span style={{ color: "#94a3b8" }}>{fmtVol(d.volume)}</span>
      </div>
    </div>
  );
}

export default function StockChart() {
  const { symbol } = useParams<{ symbol: string }>();
  const [, setLocation] = useLocation();
  const [timeframe, setTimeframe] = useState<Timeframe>("1M");
  const [indicatorResult, setIndicatorResult] = useState<InterpreterResult>({
    plots: [], hlines: [], fills: [], errors: [],
  });

  const quoteQuery = trpc.market.quote.useQuery(
    { symbol: symbol ?? "" },
    { enabled: !!symbol, retry: 2, refetchInterval: 30_000 },
  );

  const historyQuery = trpc.market.history.useQuery(
    { symbol: symbol ?? "", timeframe },
    { enabled: !!symbol, retry: 2 },
  );

  const candles = useMemo((): OHLCVPoint[] => {
    if (!historyQuery.data) return [];
    return historyQuery.data.map((h) => ({
      date: h.date,
      open: h.open,
      high: h.high,
      low: h.low,
      close: h.close,
      volume: h.volume,
    }));
  }, [historyQuery.data]);

  const chartData = useMemo(
    () => buildChartData(candles, indicatorResult),
    [candles, indicatorResult],
  );

  const pricePricePlots = indicatorResult.plots.filter((p) => p.pane === "price");
  const oscillatorPlots = indicatorResult.plots.filter((p) => p.pane === "oscillator");
  const priceHlines = indicatorResult.hlines.filter((h) => h.pane === "price");
  const oscillatorHlines = indicatorResult.hlines.filter((h) => h.pane === "oscillator");
  const hasOscillator = oscillatorPlots.length > 0 || oscillatorHlines.length > 0;

  const handleIndicatorResult = useCallback((result: InterpreterResult) => {
    setIndicatorResult(result);
  }, []);

  const quote = quoteQuery.data;
  const isUp = (quote?.changePct ?? 0) >= 0;

  const priceMin = useMemo(() => {
    if (candles.length === 0) return undefined;
    return Math.min(...candles.map((c) => c.low)) * 0.995;
  }, [candles]);

  const priceMax = useMemo(() => {
    if (candles.length === 0) return undefined;
    return Math.max(...candles.map((c) => c.high)) * 1.005;
  }, [candles]);

  const candleRenderer = useMemo(
    () => (props: object) => <CandlestickLayer {...(props as CandleLayerProps)} data={chartData} />,
    [chartData],
  );

  if (!symbol) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#050c18]">
        <p className="text-slate-400">No symbol specified.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050c18] text-foreground">
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(circle_at_10%_10%,_rgba(0,212,255,0.1),_transparent_40%),radial-gradient(circle_at_90%_90%,_rgba(124,58,237,0.08),_transparent_40%),linear-gradient(180deg,#050c18_0%,#0a1628_100%)]" />
      <div className="fixed inset-0 -z-10 opacity-[0.04] [background-image:linear-gradient(rgba(148,163,184,0.3)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.3)_1px,transparent_1px)] [background-size:40px_40px]" />

      <header className="sticky top-0 z-50 border-b border-slate-700/60 bg-[#050c18]/92 backdrop-blur-xl">
        <div className="container flex flex-wrap items-center gap-3 py-3">
          <button
            type="button"
            onClick={() => setLocation("/stocks")}
            className="flex items-center gap-2 rounded-full border border-slate-700/70 bg-slate-800/50 px-3 py-1.5 text-xs text-slate-300 transition hover:border-cyan-400/40 hover:text-cyan-100"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Stocks
          </button>

          <div className="flex items-center gap-3">
            <div className="rounded-lg border border-cyan-400/20 bg-cyan-400/8 px-3 py-1.5">
              <span className="font-mono text-sm font-bold tracking-widest text-cyan-100">
                {symbol}
              </span>
            </div>

            {quoteQuery.isLoading ? (
              <Skeleton className="h-6 w-32 bg-slate-700/50" />
            ) : quote ? (
              <div className="flex items-center gap-2">
                <span className="font-mono text-lg font-semibold text-white">
                  {fmtPrice(quote.price)}
                  <span className="ml-1 text-xs font-normal text-slate-400">TRY</span>
                </span>
                <span
                  className={`flex items-center gap-0.5 rounded-full border px-2 py-0.5 font-mono text-xs font-semibold ${
                    isUp
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                      : "border-rose-500/30 bg-rose-500/10 text-rose-400"
                  }`}
                >
                  {isUp ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                  {isUp ? "+" : ""}
                  {(quote.changePct ?? 0).toFixed(2)}%
                </span>
                <span className="hidden text-xs text-slate-500 sm:block">
                  Vol {fmtVol(quote.volume)}
                </span>
              </div>
            ) : quoteQuery.isError ? (
              <span className="text-xs text-rose-400">Quote unavailable</span>
            ) : null}
          </div>

          <div className="ml-auto flex items-center gap-1">
            {TIMEFRAMES.map((tf) => (
              <button
                key={tf}
                type="button"
                onClick={() => setTimeframe(tf)}
                className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition ${
                  timeframe === tf
                    ? "border-cyan-400/50 bg-cyan-400/15 text-cyan-100 shadow-[0_0_14px_rgba(0,212,255,0.2)]"
                    : "border-slate-700/50 bg-slate-800/40 text-slate-400 hover:border-slate-600 hover:text-slate-200"
                }`}
              >
                {tf}
              </button>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => historyQuery.refetch()}
              className="ml-2 border-slate-700/60 bg-slate-800/40 text-slate-300 hover:border-cyan-400/30 hover:text-cyan-100"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="container pb-12 pt-5">
        <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
          <div className="space-y-4">
            <div className="overflow-hidden rounded-2xl border border-slate-700/50 bg-[#0a1525]/80 shadow-[0_20px_50px_rgba(0,0,0,0.5)] backdrop-blur-sm">
              <div className="flex items-center justify-between border-b border-slate-700/40 px-4 py-3">
                <div className="flex items-center gap-2">
                  <BarChart2 className="h-4 w-4 text-cyan-400" />
                  <span className="text-sm font-semibold text-slate-100">OHLC Candlestick Chart</span>
                  {pricePricePlots.length > 0 && (
                    <span className="rounded-full border border-violet-400/30 bg-violet-400/10 px-2 py-0.5 text-[10px] text-violet-300">
                      {pricePricePlots.length} overlay{pricePricePlots.length !== 1 ? "s" : ""}
                    </span>
                  )}
                </div>
                <span className="text-[10px] text-slate-600">
                  {symbol} · {timeframe} · candlesticks
                </span>
              </div>

              <div className="p-4">
                <div className="h-80">
                  {historyQuery.isLoading ? (
                    <Skeleton className="h-full w-full bg-slate-700/40" />
                  ) : historyQuery.isError || chartData.length === 0 ? (
                    <div className="flex h-full flex-col items-center justify-center gap-3">
                      <AlertTriangle className="h-7 w-7 text-rose-400/55" />
                      <p className="text-xs text-slate-500">
                        {historyQuery.isError
                          ? "Price history unavailable for this timeframe"
                          : "No data — try a different timeframe"}
                      </p>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => historyQuery.refetch()}
                        className="border-slate-600 bg-[#111c30] text-xs text-slate-300 hover:bg-[#1a2b45]"
                      >
                        <RefreshCw className="mr-1.5 h-3 w-3" />
                        Retry
                      </Button>
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart data={chartData} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
                        <CartesianGrid stroke={gridColor} vertical={false} />
                        <XAxis
                          dataKey="label"
                          tick={{ fill: "#94a3b8", fontSize: 10 }}
                          axisLine={false}
                          tickLine={false}
                          minTickGap={28}
                        />
                        <YAxis
                          domain={[priceMin ?? "auto", priceMax ?? "auto"]}
                          tick={{ fill: "#94a3b8", fontSize: 10 }}
                          axisLine={false}
                          tickLine={false}
                          width={72}
                          tickFormatter={(v: number) =>
                            v.toLocaleString("tr-TR", { maximumFractionDigits: 0 })
                          }
                        />
                        <Tooltip content={<OHLCTooltip />} />

                        <Customized component={candleRenderer} />

                        {pricePricePlots.map((plot, idx) => (
                          <Line
                            key={plot.id}
                            type="monotone"
                            dataKey={plot.id}
                            stroke={
                              plot.color !== "inherit"
                                ? plot.color
                                : indicatorColors[(idx + 1) % indicatorColors.length]
                            }
                            strokeWidth={plot.lineWidth}
                            dot={false}
                            connectNulls
                            name={plot.label}
                          />
                        ))}

                        {priceHlines.map((hl) => (
                          <ReferenceLine
                            key={hl.id}
                            y={hl.value}
                            stroke={hl.color}
                            strokeDasharray="4 3"
                            strokeWidth={1}
                            label={{
                              value: hl.label,
                              fill: hl.color,
                              fontSize: 9,
                              position: "right",
                            }}
                          />
                        ))}

                        <Line
                          type="monotone"
                          dataKey="close"
                          stroke="transparent"
                          dot={false}
                          isAnimationActive={false}
                        />
                      </ComposedChart>
                    </ResponsiveContainer>
                  )}
                </div>

                <div className="mt-2 h-20">
                  {!historyQuery.isLoading && chartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData} margin={{ top: 0, right: 8, bottom: 0, left: 0 }}>
                        <XAxis dataKey="label" hide />
                        <YAxis
                          tick={{ fill: "#475569", fontSize: 9 }}
                          axisLine={false}
                          tickLine={false}
                          width={72}
                          tickFormatter={fmtVol}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "#060e1b",
                            border: "1px solid rgba(0,212,255,0.15)",
                            borderRadius: 10,
                            fontSize: 11,
                          }}
                          formatter={(value: number) => [fmtVol(value), "Volume"]}
                        />
                        <Bar
                          dataKey="volume"
                          fill="#00d4ff"
                          fillOpacity={0.25}
                          radius={[2, 2, 0, 0]}
                          isAnimationActive={false}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex h-full items-center justify-center text-[10px] text-slate-700">
                      Volume
                    </div>
                  )}
                </div>

                {hasOscillator && (
                  <div className="mt-3">
                    <div className="mb-1 flex items-center gap-2 border-t border-slate-700/30 pt-3">
                      <span className="text-[10px] uppercase tracking-widest text-slate-600">
                        Oscillator
                      </span>
                      {oscillatorPlots.map((p, i) => (
                        <span
                          key={p.id}
                          className="text-[10px]"
                          style={{
                            color:
                              p.color !== "inherit"
                                ? p.color
                                : indicatorColors[i % indicatorColors.length],
                          }}
                        >
                          {p.label}
                        </span>
                      ))}
                    </div>
                    <div className="h-36">
                      <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart data={chartData} margin={{ top: 2, right: 8, bottom: 0, left: 0 }}>
                          <CartesianGrid stroke={gridColor} vertical={false} />
                          <XAxis dataKey="label" hide />
                          <YAxis
                            tick={{ fill: "#475569", fontSize: 9 }}
                            axisLine={false}
                            tickLine={false}
                            width={36}
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "#060e1b",
                              border: "1px solid rgba(124,58,237,0.25)",
                              borderRadius: 10,
                              fontSize: 11,
                            }}
                          />
                          {oscillatorPlots.map((plot, idx) => (
                            <Line
                              key={plot.id}
                              type="monotone"
                              dataKey={plot.id}
                              stroke={
                                plot.color !== "inherit"
                                  ? plot.color
                                  : indicatorColors[idx % indicatorColors.length]
                              }
                              strokeWidth={plot.lineWidth}
                              dot={false}
                              connectNulls
                              name={plot.label}
                            />
                          ))}
                          {oscillatorHlines.map((hl) => (
                            <ReferenceLine
                              key={hl.id}
                              y={hl.value}
                              stroke={hl.color}
                              strokeDasharray="4 3"
                              strokeWidth={1}
                              label={{
                                value: String(hl.value),
                                fill: hl.color,
                                fontSize: 9,
                                position: "right",
                              }}
                            />
                          ))}
                        </ComposedChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {quote && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { label: "Open", value: fmtPrice(quote.open) },
                  { label: "High", value: fmtPrice(quote.high) },
                  { label: "Low", value: fmtPrice(quote.low) },
                  { label: "Prev. Close", value: fmtPrice(quote.previousClose) },
                ].map(({ label, value }) => (
                  <div
                    key={label}
                    className="rounded-xl border border-slate-700/40 bg-[#0a1525]/70 p-3 backdrop-blur"
                  >
                    <p className="text-[10px] uppercase tracking-widest text-slate-600">{label}</p>
                    <p className="mt-1 font-mono text-sm font-semibold text-slate-100">{value}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="xl:sticky xl:top-20 xl:self-start">
            <IndicatorStudio candles={candles} onResult={handleIndicatorResult} />
          </div>
        </div>

        <p className="mt-6 text-center text-[10px] text-slate-700">
          15-min delayed · Yahoo Finance · {symbol} · {timeframe} timeframe
        </p>
      </main>
    </div>
  );
}
