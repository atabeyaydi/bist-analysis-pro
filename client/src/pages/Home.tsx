import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { useIsMobile } from "@/hooks/useMobile";
import {
  heroKpis,
  investorOwnership,
  navLabels,
  pageCopy,
  pestelCards,
  recommendations,
  swotMatrix,
  type Locale,
} from "@/lib/bistContent";
import {
  bistCommodities,
  buildCommodityNarrative,
  buildCommoditySeries,
  buildCommoditySummary,
  buildLiveChartSeries,
  commodityTimeframes,
  type CommodityChartPoint,
  type CommodityTimeframe,
} from "@/lib/bistCommodities";
import { forecastSeries, recentHourlyPerformance } from "@/lib/bistMarketData";
import { generateForecastPanels, summarizeSignalBalance } from "@/lib/bistForecast";
import { MarketGrid } from "@/components/MarketGrid";
import { TickerTape } from "@/components/TickerTape";
import { IndicatorStudio } from "@/components/IndicatorStudio";
import type { InterpreterResult } from "@/lib/pineInterpreter";
import { trpc } from "@/lib/trpc";
import type { LucideIcon } from "lucide-react";
import {
  AlertTriangle,
  ArrowUpRight,
  BadgeDollarSign,
  Banknote,
  BarChart2,
  BriefcaseBusiness,
  Building2,
  Cpu,
  Globe2,
  Landmark,
  Leaf,
  LineChart as LineChartIcon,
  Menu,
  RefreshCw,
  Scale,
  Search,
  ShieldAlert,
  Sliders,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useLocation, useSearch } from "wouter";
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const iconMap: Record<string, LucideIcon> = {
  political: Landmark,
  economic: BadgeDollarSign,
  social: Users,
  technological: Cpu,
  environmental: Leaf,
  legal: Scale,
};

const swotIcons: Record<string, LucideIcon> = {
  strengths: TrendingUp,
  weaknesses: ShieldAlert,
  opportunities: Sparkles,
  threats: Globe2,
};

const kpiIcons: LucideIcon[] = [Building2, TrendingUp, BriefcaseBusiness, Banknote];
const donutColors = ["#00d4ff", "#0093d0", "#2c4f79", "#22324e"];
const volumeColor = "#1b8fff";
const gridColor = "rgba(148, 163, 184, 0.18)";

const animatedTargets = {
  marketCap: 19.68,
  bist100: 14201,
  listedCompanies: 575,
  dailyVolume: 184.34,
} as const;

function formatAnimatedMetric(metricKey: keyof typeof animatedTargets, locale: Locale, value: number) {
  if (metricKey === "marketCap") return locale === "en" ? `TRY ${value.toFixed(2)}T` : `${value.toFixed(2).replace(".", ",")} trilyon TL`;
  if (metricKey === "dailyVolume") return locale === "en" ? `TRY ${value.toFixed(2)}B` : `${value.toFixed(2).replace(".", ",")} milyar TL`;
  if (metricKey === "bist100") return locale === "en" ? Math.round(value).toLocaleString("en-US") : Math.round(value).toLocaleString("tr-TR");
  return Math.round(value).toLocaleString(locale === "en" ? "en-US" : "tr-TR");
}

function AnimatedKpiValue({ metricKey, locale, liveValue }: { metricKey: keyof typeof animatedTargets; locale: Locale; liveValue?: number | null }) {
  const [value, setValue] = useState(0);
  const target = (liveValue != null && Number.isFinite(liveValue)) ? liveValue : animatedTargets[metricKey];

  useEffect(() => {
    let frame = 0;
    const totalFrames = 30;
    const interval = window.setInterval(() => {
      frame += 1;
      const progress = frame / totalFrames;
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(target * eased);
      if (frame >= totalFrames) window.clearInterval(interval);
    }, 22);

    return () => window.clearInterval(interval);
  }, [target]);

  return <>{formatAnimatedMetric(metricKey, locale, value)}</>;
}

function SectionHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-8 max-w-3xl space-y-3 md:mb-10">
      <span className="inline-flex rounded-full border border-cyan-300/35 bg-cyan-400/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.28em] text-cyan-100/85">
        {eyebrow}
      </span>
      <h2 className="text-3xl font-semibold tracking-tight text-white md:text-4xl">{title}</h2>
      <p className="text-sm leading-7 text-slate-300 md:text-base">{description}</p>
    </div>
  );
}

function CommoditySelector({
  locale,
  searchTerm,
  onSearchTermChange,
  filteredSymbols,
  selectedSymbol,
  onSymbolSelect,
}: {
  locale: Locale;
  searchTerm: string;
  onSearchTermChange: (value: string) => void;
  filteredSymbols: typeof bistCommodities;
  selectedSymbol: string;
  onSymbolSelect: (symbol: string) => void;
}) {
  return (
    <div className="rounded-2xl border border-slate-700/80 bg-[#111c30]/90 p-4 shadow-[0_12px_38px_rgba(0,0,0,0.4)]">
      <p className="text-xs uppercase tracking-[0.22em] text-cyan-200/80">{locale === "en" ? "BIST symbols" : "BIST sembolleri"}</p>
      <div className="relative mt-3">
        <Search className="pointer-events-none absolute top-2.5 left-2.5 h-4 w-4 text-slate-500" />
        <Input
          value={searchTerm}
          onChange={(event) => onSearchTermChange(event.target.value)}
          placeholder={locale === "en" ? "Search symbol..." : "Sembol ara..."}
          className="border-slate-700/90 bg-[#0b1423] pl-8 text-slate-200 placeholder:text-slate-500 focus-visible:ring-cyan-400/35"
        />
      </div>
      <div className="mt-4 max-h-[420px] space-y-2 overflow-auto pr-1">
        {filteredSymbols.map((item) => {
          const active = selectedSymbol === item.symbol;
          return (
            <button
              key={item.symbol}
              type="button"
              onClick={() => onSymbolSelect(item.symbol)}
              className={`w-full rounded-xl border px-3 py-2 text-left transition ${
                active
                  ? "border-cyan-300/70 bg-cyan-400/12 text-cyan-100 shadow-[0_0_20px_rgba(0,212,255,0.2)]"
                  : "border-slate-700 bg-[#0b1423] text-slate-300 hover:border-cyan-400/35 hover:text-cyan-100"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-sm font-semibold">{item.symbol}</span>
                <span className="text-[11px] uppercase text-slate-500">{item.sector[locale]}</span>
              </div>
              <p className="mt-1 truncate text-xs text-slate-400">{item.name[locale]}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function Home() {
  const [location, setLocation] = useLocation();
  const search = useSearch();
  const [locale, setLocale] = useState<Locale>("en");
  const [selectedHorizon, setSelectedHorizon] = useState<"1h" | "2h" | "4h" | "1d" | "3d" | "5d" | "7d" | "1m">("3d");
  const [selectedTimeframe, setSelectedTimeframe] = useState<CommodityTimeframe>("1M");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectorOpen, setSelectorOpen] = useState(false);
  const [pineResult, setPineResult] = useState<InterpreterResult>({ plots: [], hlines: [], fills: [], errors: [] });

  const urlSymbol = useMemo(() => {
    const params = new URLSearchParams(search);
    return params.get("symbol");
  }, [search]);

  const [selectedSymbol, setSelectedSymbol] = useState(urlSymbol ?? "THYAO");

  useEffect(() => {
    if (urlSymbol && urlSymbol !== selectedSymbol) {
      setSelectedSymbol(urlSymbol);
      setTimeout(() => {
        const el = document.getElementById("charts");
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 200);
    }
  }, [urlSymbol]);

  const copy = pageCopy[locale];
  const isMobile = useIsMobile();

  const indexQuery = trpc.market.indexQuote.useQuery(undefined, { refetchInterval: 5 * 60 * 1000, retry: 2 });
  const quoteQuery = trpc.market.quote.useQuery(
    { symbol: selectedSymbol },
    { refetchInterval: 5 * 60 * 1000, retry: 2 },
  );
  const historyQuery = trpc.market.history.useQuery(
    { symbol: selectedSymbol, timeframe: selectedTimeframe },
    { refetchInterval: 60 * 60 * 1000, retry: 2 },
  );
  const bist100ListQuery = trpc.market.bist100List.useQuery(undefined, {
    refetchInterval: 30_000,
    retry: 2,
  });

  const liveMarketCapT = useMemo(() => {
    if (!bist100ListQuery.data) return null;
    const totalB = bist100ListQuery.data.reduce((sum, item) => sum + item.marketCapBillionTry, 0);
    return totalB / 1000;
  }, [bist100ListQuery.data]);

  const liveDailyVolumeB = useMemo(() => {
    if (!bist100ListQuery.data) return null;
    const totalVol = bist100ListQuery.data.reduce((sum, item) => sum + (item.volume ?? 0), 0);
    return totalVol / 1_000_000_000;
  }, [bist100ListQuery.data]);

  const isLoadingSymbol = quoteQuery.isLoading || historyQuery.isLoading;

  const forecastPanels = useMemo(
    () => generateForecastPanels(Array.from(forecastSeries), recentHourlyPerformance.map((item) => item.close)),
    [],
  );
  const forecastSummary = useMemo(() => summarizeSignalBalance(forecastPanels), [forecastPanels]);

  const localizedPestel = pestelCards.map((card) => ({
    ...card,
    title: card.title[locale],
    insights: card.insights[locale],
  }));

  const localizedRecommendations = recommendations.map((item) => ({
    ...item,
    title: item.title[locale],
    body: item.body[locale],
  }));

  const selectedPanel = forecastPanels.find((panel) => panel.horizon === selectedHorizon) ?? forecastPanels[0];
  const selectedCommodity = useMemo(
    () => bistCommodities.find((item) => item.symbol === selectedSymbol) ?? bistCommodities[0],
    [selectedSymbol],
  );
  const narrative = useMemo(() => buildCommodityNarrative(selectedSymbol, locale), [locale, selectedSymbol]);

  const commodityChartData = useMemo((): CommodityChartPoint[] => {
    if (historyQuery.data && historyQuery.data.length > 0) {
      return buildLiveChartSeries(historyQuery.data);
    }
    return [];
  }, [historyQuery.data]);

  const indicatorCandles = useMemo(() => {
    return historyQuery.data?.map((p) => ({
      date: p.date,
      open: p.open ?? p.close,
      high: p.high ?? p.close,
      low: p.low ?? p.close,
      close: p.close,
      volume: p.volume ?? 0,
    })) ?? [];
  }, [historyQuery.data]);

  const commoditySummary = useMemo(() => {
    const liveQuote = quoteQuery.data;
    const chartPoints = commodityChartData;
    const lastPoint = chartPoints.length > 0 ? chartPoints[chartPoints.length - 1] : null;

    if (liveQuote && lastPoint) {
      return {
        price: liveQuote.price,
        changePct: liveQuote.changePct,
        volume: liveQuote.volume,
        marketCapBillionTry: selectedCommodity.marketCapBillionTry,
        ma20: lastPoint.ma20,
        ma50: lastPoint.ma50,
        rsi: lastPoint.rsi,
      };
    }

    if (!lastPoint) {
      return {
        price: liveQuote?.price ?? selectedCommodity.basePrice,
        changePct: liveQuote?.changePct ?? 0,
        volume: liveQuote?.volume ?? selectedCommodity.avgVolumeMillion * 1_000_000,
        marketCapBillionTry: selectedCommodity.marketCapBillionTry,
        ma20: 0,
        ma50: 0,
        rsi: 50,
      };
    }

    return buildCommoditySummary(selectedSymbol, selectedTimeframe, chartPoints);
  }, [quoteQuery.data, commodityChartData, selectedSymbol, selectedTimeframe, selectedCommodity]);

  const filteredSymbols = useMemo(
    () =>
      bistCommodities.filter(
        (item) =>
          item.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.name[locale].toLowerCase().includes(searchTerm.toLowerCase()),
      ),
    [locale, searchTerm],
  );

  const selectedSymbolChangeClass =
    commoditySummary.changePct >= 0
      ? "bg-emerald-500/20 text-emerald-200 border-emerald-400/35"
      : "bg-rose-500/20 text-rose-200 border-rose-400/35";
  const selectedSymbolChangeLabel = `${commoditySummary.changePct > 0 ? "+" : ""}${commoditySummary.changePct.toFixed(2)}%`;

  const chartFooterTime = useMemo(
    () =>
      new Date().toLocaleString(locale === "en" ? "en-GB" : "tr-TR", {
        dateStyle: "medium",
        timeStyle: "medium",
        timeZone: "Europe/Istanbul",
      }),
    [locale],
  );
  const sectorContextData = useMemo(() => {
    const selectedSectorLabel = selectedCommodity.sector[locale];
    const selectedSectorShare = 35;
    const bankingShare = selectedCommodity.sector.en === "Banking" ? 18 : 24;
    const industryShare = selectedCommodity.sector.en === "Banking" ? 24 : 22;
    const remaining = 100 - selectedSectorShare - bankingShare - industryShare;
    return [
      { name: selectedSectorLabel, value: selectedSectorShare },
      { name: locale === "en" ? "Financials" : "Finans", value: bankingShare },
      { name: locale === "en" ? "Industrials" : "Sanayi", value: industryShare },
      { name: locale === "en" ? "Other" : "Diğer", value: remaining },
    ];
  }, [locale, selectedCommodity.sector]);

  return (
    <div className="min-h-screen bg-[#050c18] text-foreground">
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_10%_15%,_rgba(0,212,255,0.14),_transparent_38%),radial-gradient(ellipse_at_85%_10%,_rgba(124,58,237,0.12),_transparent_38%),radial-gradient(ellipse_at_50%_85%,_rgba(0,212,255,0.06),_transparent_40%),linear-gradient(180deg,#050c18_0%,#071120_100%)]" />
      <div className="fixed inset-0 -z-10 opacity-[0.06] [background-image:linear-gradient(rgba(148,163,184,0.3)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.3)_1px,transparent_1px)] [background-size:44px_44px]" />

      <header className="sticky top-0 z-50 border-b border-slate-700/60 bg-[#050c18]/92 backdrop-blur-xl">
        <div className="container flex flex-col gap-3 py-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-400/10">
                <BarChart2 className="h-4 w-4 text-cyan-300" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.28em] text-cyan-100">AlgoTrader Pro</p>
                <p className="text-[10px] text-slate-400">BIST100 Quant Dashboard</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg border border-slate-700/70 bg-[#0a1525]/80 px-3 py-1.5 text-[11px] text-slate-300 backdrop-blur">
                XU100{" "}
                {indexQuery.isLoading ? (
                  <span className="font-mono text-slate-500">—</span>
                ) : (
                  <span className={`font-mono ${(indexQuery.data?.changePct ?? 0) >= 0 ? "text-emerald-300" : "text-rose-300"}`}>
                    {(indexQuery.data?.price ?? animatedTargets.bist100).toLocaleString("en-US")}
                    <span className="ml-1 text-[10px]">
                      {(indexQuery.data?.changePct ?? 0) >= 0 ? "▲" : "▼"}
                      {Math.abs(indexQuery.data?.changePct ?? 0).toFixed(2)}%
                    </span>
                  </span>
                )}
              </span>
              <span className={`rounded-lg border px-3 py-1.5 text-[11px] ${selectedSymbolChangeClass}`}>
                {selectedSymbol} <span className="ml-1 font-mono">{selectedSymbolChangeLabel}</span>
              </span>
              <span className="rounded-lg border border-slate-700/70 bg-[#0a1525]/80 px-3 py-1.5 text-[11px] text-slate-300">
                {locale === "en" ? "Vol" : "Hacim"} <span className="font-mono text-cyan-100">{Math.round(commoditySummary.volume / 1_000_000)}M</span>
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <nav className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setLocation("/stocks")}
                className="flex items-center gap-1.5 rounded-full border border-slate-700/60 bg-slate-800/40 px-3 py-1.5 text-[11px] font-medium text-slate-300 transition hover:border-cyan-400/40 hover:text-cyan-100 hover:shadow-[0_0_12px_rgba(0,212,255,0.15)]"
              >
                <TrendingUp className="h-3 w-3" />
                {locale === "en" ? "Stocks" : "Hisseler"}
              </button>
              <a
                href="#charts"
                className="flex items-center gap-1.5 rounded-full border border-slate-700/60 bg-slate-800/40 px-3 py-1.5 text-[11px] font-medium text-slate-300 no-underline transition hover:border-cyan-400/40 hover:text-cyan-100 hover:shadow-[0_0_12px_rgba(0,212,255,0.15)]"
              >
                <LineChartIcon className="h-3 w-3" />
                {locale === "en" ? "Charts" : "Grafikler"}
              </a>
              <a
                href="#indicators"
                className="flex items-center gap-1.5 rounded-full border border-violet-500/35 bg-violet-400/8 px-3 py-1.5 text-[11px] font-medium text-violet-300 no-underline transition hover:border-violet-400/55 hover:text-violet-100 hover:shadow-[0_0_12px_rgba(124,58,237,0.2)]"
              >
                <Sliders className="h-3 w-3" />
                {locale === "en" ? "Indicators" : "Göstergeler"}
              </a>
              <a
                href="#market"
                className="flex items-center gap-1.5 rounded-full border border-cyan-500/35 bg-cyan-400/8 px-3 py-1.5 text-[11px] font-medium text-cyan-300 no-underline transition hover:border-cyan-300/55 hover:text-cyan-100 hover:shadow-[0_0_12px_rgba(0,212,255,0.2)]"
              >
                <BarChart2 className="h-3 w-3" />
                {locale === "en" ? "Market" : "Piyasa"}
              </a>
              {navLabels.en.slice(0, 3).map((label) => (
                <a
                  key={label}
                  href={`#${label.toLowerCase().replace(/ /g, "-")}`}
                  className="rounded-full border border-slate-700/50 bg-slate-800/30 px-3 py-1.5 text-[11px] font-medium text-slate-400 no-underline transition hover:border-slate-500/60 hover:text-slate-200"
                >
                  {label}
                </a>
              ))}
            </nav>

            <Button
              type="button"
              className="rounded-full border border-cyan-300/45 bg-cyan-500/15 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-cyan-100 hover:bg-cyan-400/25 hover:shadow-[0_0_14px_rgba(0,212,255,0.3)]"
              onClick={() => setLocale((current) => (current === "en" ? "tr" : "en"))}
            >
              {copy.languageToggle}
            </Button>
          </div>
        </div>
      </header>

      <TickerTape locale={locale} />

      <main className="container pb-16">
        <section id="overview" className="grid gap-8 py-10 md:py-16 lg:grid-cols-[1.08fr_0.92fr]">
          <div className="space-y-7">
            <div className="inline-flex items-center gap-3 rounded-full border border-cyan-300/20 bg-cyan-400/10 px-4 py-2 text-xs text-cyan-100/90">
              <span className="h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_15px_rgba(0,212,255,0.95)]" />
              {copy.heroEyebrow}
            </div>

            <div className="space-y-5">
              <h1 className="max-w-4xl text-4xl font-semibold leading-tight text-white md:text-6xl md:leading-[1.04]">{copy.heroTitle}</h1>
              <p className="max-w-3xl text-base leading-8 text-slate-300 md:text-lg">{copy.heroBody}</p>
            </div>

            <div className="flex flex-wrap gap-3 text-xs text-slate-300">
              <span className="rounded-full border border-slate-500/45 bg-[#111c30]/90 px-3 py-2">{copy.sourceBadge}</span>
              <span className="rounded-full border border-slate-500/45 bg-[#111c30]/90 px-3 py-2">{copy.methodologyBadge}</span>
              <span className="rounded-full border border-slate-500/45 bg-[#111c30]/90 px-3 py-2">{copy.simulationBadge}</span>
            </div>
          </div>

          <div className="grid gap-4 self-start sm:grid-cols-2">
            {heroKpis.map((kpi, index) => {
              const Icon = kpiIcons[index];
              return (
                <div
                  key={kpi.key}
                  className="group relative overflow-hidden rounded-2xl border border-slate-600/70 bg-[#111c30]/88 p-5 shadow-[0_20px_40px_rgba(0,0,0,0.35)] transition duration-300 hover:-translate-y-1 hover:border-cyan-300/55 hover:shadow-[0_0_26px_rgba(0,212,255,0.18)]"
                >
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(0,212,255,0.15),_transparent_36%)] opacity-80" />
                  <div className="relative space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="rounded-xl border border-cyan-300/35 bg-cyan-400/10 p-2.5 text-cyan-100">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="text-[11px] uppercase tracking-[0.2em] text-slate-500">BIST</span>
                    </div>
                    <div>
                      <p className="font-mono text-3xl font-semibold tracking-tight text-white">
                        <AnimatedKpiValue
                          metricKey={kpi.key as keyof typeof animatedTargets}
                          locale={locale}
                          liveValue={
                            kpi.key === "bist100"          ? (indexQuery.data?.price ?? null)
                            : kpi.key === "marketCap"      ? liveMarketCapT
                            : kpi.key === "dailyVolume"    ? liveDailyVolumeB
                            : kpi.key === "listedCompanies" ? (bist100ListQuery.data?.length ?? null)
                            : null
                          }
                        />
                      </p>
                      <p className="mt-2 text-sm font-medium text-slate-200">{kpi.label[locale]}</p>
                      <p className="mt-1 text-xs text-slate-400">{kpi.context[locale]}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section id="market" className="py-10 md:py-14">
          <SectionHeader
            eyebrow={locale === "en" ? "Live market data" : "Canlı piyasa verisi"}
            title={locale === "en" ? "BIST100 Market Grid" : "BIST100 Piyasa Tablosu"}
            description={locale === "en"
              ? "Live prices, change percentages, and volume for all 37 BIST100 constituents. Click any row to load its chart below. Star symbols to build your watchlist."
              : "37 BIST100 bileşeninin canlı fiyatları, değişim yüzdeleri ve hacim verileri. Grafik yüklemek için satıra tıklayın. Yıldız ile izleme listesi oluşturun."}
          />
          <MarketGrid
            locale={locale}
            selectedSymbol={selectedSymbol}
            onSelectSymbol={(symbol) => {
              setSelectedSymbol(symbol);
              const chartsEl = document.getElementById("charts");
              if (chartsEl) chartsEl.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
          />
        </section>

        <section id="pestel" className="py-10 md:py-16">
          <SectionHeader eyebrow="Framework" title="PESTEL" description={copy.pestelIntro} />
          <article className="mb-5 rounded-2xl border border-cyan-300/30 bg-cyan-400/8 p-4 text-sm leading-7 text-slate-200">
            <p className="font-mono text-cyan-100">{selectedCommodity.symbol} · {selectedCommodity.name[locale]}</p>
            <p className="mt-2">{narrative.pestel}</p>
          </article>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {localizedPestel.map((card) => {
              const Icon = iconMap[card.key];
              return (
                <article
                  key={card.key}
                  className={`rounded-2xl border border-slate-600/70 bg-gradient-to-br ${card.color} p-6 shadow-[0_16px_45px_rgba(0,0,0,0.25)]`}
                >
                  <div className="mb-5 flex items-center gap-3">
                    <div className="rounded-xl border border-cyan-300/25 bg-[#0b1423]/70 p-3 text-cyan-200">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-xl font-semibold text-white">{card.title}</h3>
                  </div>
                  <div className="space-y-4 text-sm leading-7 text-slate-100">
                    {card.insights.map((insight) => (
                      <p key={insight}>{insight}</p>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section id="swot" className="py-10 md:py-16">
          <SectionHeader eyebrow="Strategic synthesis" title="SWOT" description={copy.swotIntro} />
          <article className="mb-5 rounded-2xl border border-cyan-300/30 bg-cyan-400/8 p-4 text-sm leading-7 text-slate-200">
            <p className="font-mono text-cyan-100">{selectedCommodity.symbol} · {selectedCommodity.sector[locale]}</p>
            <p className="mt-2">{narrative.swot}</p>
          </article>
          <div className="grid gap-5 md:grid-cols-2">
            {(Object.keys(swotMatrix) as Array<keyof typeof swotMatrix>).map((quadrant) => {
              const Icon = swotIcons[quadrant];
              return (
                <article key={quadrant} className="rounded-2xl border border-slate-600/70 bg-[#111c30]/86 p-6 shadow-[0_16px_45px_rgba(0,0,0,0.3)]">
                  <div className="mb-5 flex items-center gap-3">
                    <div className="rounded-xl border border-cyan-300/25 bg-cyan-400/12 p-3 text-cyan-100">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-xl font-semibold text-white">{copy.quadrantLabels[quadrant]}</h3>
                  </div>
                  <div className="space-y-3 text-sm leading-7 text-slate-300">
                    {swotMatrix[quadrant][locale].map((point) => (
                      <p key={point}>{point}</p>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section id="charts" className="py-10 md:py-16">
          <SectionHeader eyebrow="Evidence layer" title="Charts" description={copy.chartsIntro} />

          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {isMobile && (
                <Sheet open={selectorOpen} onOpenChange={setSelectorOpen}>
                  <SheetTrigger asChild>
                    <Button
                      variant="outline"
                      className="border-slate-600 bg-[#111c30]/90 text-slate-100 hover:bg-[#1a2b45] hover:text-cyan-100"
                    >
                      <Menu className="mr-2 h-4 w-4" />
                      {locale === "en" ? "Symbols" : "Semboller"}
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="left" className="border-slate-700 bg-[#0b1220]">
                    <SheetHeader className="px-0 pb-3">
                      <SheetTitle className="text-cyan-100">{locale === "en" ? "BIST Selector" : "BIST Seçici"}</SheetTitle>
                      <SheetDescription>{locale === "en" ? "Choose a symbol for chart analysis." : "Analiz için sembol seçin."}</SheetDescription>
                    </SheetHeader>
                    <CommoditySelector
                      locale={locale}
                      searchTerm={searchTerm}
                      onSearchTermChange={setSearchTerm}
                      filteredSymbols={filteredSymbols}
                      selectedSymbol={selectedSymbol}
                      onSymbolSelect={(symbol) => {
                        setSelectedSymbol(symbol);
                        setSelectorOpen(false);
                      }}
                    />
                  </SheetContent>
                </Sheet>
              )}

              <div className="flex flex-wrap gap-2">
                {commodityTimeframes.map((timeframe) => (
                  <button
                    key={timeframe}
                    type="button"
                    onClick={() => setSelectedTimeframe(timeframe)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                      selectedTimeframe === timeframe
                        ? "border-cyan-300/65 bg-cyan-400/15 text-cyan-100 shadow-[0_0_14px_rgba(0,212,255,0.25)]"
                        : "border-slate-600 bg-[#111c30]/80 text-slate-300 hover:border-cyan-400/40 hover:text-cyan-100"
                    }`}
                  >
                    {timeframe}
                  </button>
                ))}
              </div>
            </div>
            <span className="rounded-lg border border-slate-600/80 bg-[#111c30]/85 px-3 py-2 text-xs text-slate-300">
              {locale === "en" ? "Active" : "Aktif"}: <span className="font-mono text-cyan-100">{selectedCommodity.symbol}</span> · {selectedCommodity.name[locale]}
            </span>
          </div>

          <div className="grid gap-5 xl:grid-cols-[0.32fr_0.68fr]">
            {!isMobile && (
              <CommoditySelector
                locale={locale}
                searchTerm={searchTerm}
                onSearchTermChange={setSearchTerm}
                filteredSymbols={filteredSymbols}
                selectedSymbol={selectedSymbol}
                onSymbolSelect={setSelectedSymbol}
              />
            )}

            <div className="space-y-5">
              <article className="rounded-2xl border border-slate-600/75 bg-[#111c30]/88 p-5 shadow-[0_20px_45px_rgba(0,0,0,0.35)]">
                {isLoadingSymbol ? (
                  <div className="grid gap-4 md:grid-cols-4">
                    <Skeleton className="h-20 bg-slate-700/55" />
                    <Skeleton className="h-20 bg-slate-700/55" />
                    <Skeleton className="h-20 bg-slate-700/55" />
                    <Skeleton className="h-20 bg-slate-700/55" />
                  </div>
                ) : (
                  <div className="grid gap-4 md:grid-cols-4">
                    <div className="rounded-xl border border-slate-600 bg-[#0b1423] p-4">
                      <p className="text-[11px] uppercase tracking-[0.22em] text-slate-500">{locale === "en" ? "Price" : "Fiyat"}</p>
                      <p className="mt-2 font-mono text-2xl font-semibold text-white">{commoditySummary.price.toLocaleString(locale === "en" ? "en-US" : "tr-TR")}</p>
                    </div>
                    <div className="rounded-xl border border-slate-600 bg-[#0b1423] p-4">
                      <p className="text-[11px] uppercase tracking-[0.22em] text-slate-500">{locale === "en" ? "Change" : "Değişim"}</p>
                      <p className={`mt-2 font-mono text-2xl font-semibold ${commoditySummary.changePct >= 0 ? "text-emerald-300" : "text-rose-300"}`}>
                        {selectedSymbolChangeLabel}
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-600 bg-[#0b1423] p-4">
                      <p className="text-[11px] uppercase tracking-[0.22em] text-slate-500">{locale === "en" ? "Volume" : "Hacim"}</p>
                      <p className="mt-2 font-mono text-2xl font-semibold text-white">{Math.round(commoditySummary.volume / 1_000_000).toLocaleString(locale === "en" ? "en-US" : "tr-TR")}M</p>
                    </div>
                    <div className="rounded-xl border border-slate-600 bg-[#0b1423] p-4">
                      <p className="text-[11px] uppercase tracking-[0.22em] text-slate-500">{locale === "en" ? "Mkt Cap" : "Piyasa Değeri"}</p>
                      <p className="mt-2 font-mono text-2xl font-semibold text-white">{commoditySummary.marketCapBillionTry.toLocaleString(locale === "en" ? "en-US" : "tr-TR")}B</p>
                    </div>
                  </div>
                )}
              </article>

              <article className="rounded-2xl border border-slate-600/75 bg-[#111c30]/88 p-5 shadow-[0_20px_45px_rgba(0,0,0,0.35)]">
                <div className="mb-4 flex items-end justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-semibold text-white">{locale === "en" ? "Price chart with moving averages" : "Hareketli ortalamalı fiyat grafiği"}</h3>
                    <p className="text-xs text-slate-400">{selectedCommodity.symbol} · {selectedTimeframe}</p>
                  </div>
                </div>
                <div className="h-72">
                  {isLoadingSymbol ? (
                    <Skeleton className="h-full w-full bg-slate-700/55" />
                  ) : commodityChartData.length === 0 ? (
                    <div className="flex h-full flex-col items-center justify-center gap-3">
                      <AlertTriangle className="h-7 w-7 text-rose-400/55" />
                      <p className="text-xs text-slate-500">{locale === "en" ? "Chart data unavailable for this timeframe" : "Bu zaman dilimine ait grafik verisi yok"}</p>
                      <Button variant="outline" size="sm" onClick={() => historyQuery.refetch()} className="border-slate-600 bg-[#111c30] text-xs text-slate-300 hover:bg-[#1a2b45] hover:text-cyan-100">
                        <RefreshCw className="mr-1.5 h-3 w-3" />{locale === "en" ? "Retry" : "Tekrar Dene"}
                      </Button>
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart data={commodityChartData.map((pt, i) => {
                        const overlay: Record<string, number | null> = {};
                        for (const plot of pineResult.plots.filter(p => p.pane === "price")) {
                          const found = plot.data.find(d => d.index === i);
                          overlay[`pine_${plot.id}`] = found?.value ?? null;
                        }
                        for (const fill of pineResult.fills.filter(f => f.pane === "price")) {
                          const v1 = overlay[`pine_${fill.series1Id}`] ?? null;
                          const v2 = overlay[`pine_${fill.series2Id}`] ?? null;
                          if (v1 !== null && v2 !== null) {
                            overlay[`${fill.id}_base`] = Math.min(v1, v2);
                            overlay[`${fill.id}_band`] = Math.max(v1, v2) - Math.min(v1, v2);
                          } else {
                            overlay[`${fill.id}_base`] = null;
                            overlay[`${fill.id}_band`] = null;
                          }
                        }
                        return { ...pt, ...overlay };
                      })}>
                        <CartesianGrid stroke={gridColor} vertical={false} />
                        <XAxis dataKey="label" tick={{ fill: "#cbd5e1", fontSize: 11 }} axisLine={false} tickLine={false} minTickGap={24} />
                        <YAxis tick={{ fill: "#cbd5e1", fontSize: 11 }} axisLine={false} tickLine={false} width={72} />
                        <Tooltip
                          contentStyle={{ backgroundColor: "#0b1423", border: "1px solid rgba(0,212,255,0.24)", borderRadius: 12 }}
                          labelStyle={{ color: "#e2e8f0" }}
                        />
                        {pineResult.fills.filter(f => f.pane === "price").flatMap(fill => [
                          <Area key={`${fill.id}_base`} type="monotone" dataKey={`${fill.id}_base`} stroke="none" fill="transparent" fillOpacity={0} stackId={fill.id} dot={false} legendType="none" />,
                          <Area key={`${fill.id}_band`} type="monotone" dataKey={`${fill.id}_band`} stroke="none" fill={fill.color} fillOpacity={0.18} stackId={fill.id} dot={false} legendType="none" />,
                        ])}
                        <Line type="monotone" dataKey="close" stroke="#00d4ff" strokeWidth={2.5} dot={false} name="Price" />
                        <Line type="monotone" dataKey="ma20" stroke="#60a5fa" strokeWidth={1.5} dot={false} name="MA20" strokeDasharray="4 2" />
                        <Line type="monotone" dataKey="ma50" stroke="#22d3ee" strokeWidth={1.5} dot={false} name="MA50" strokeDasharray="4 2" />
                        {pineResult.plots.filter(p => p.pane === "price").map(plot =>
                          plot.style === "histogram" ? (
                            <Bar key={plot.id} dataKey={`pine_${plot.id}`} fill={plot.color} opacity={0.8} name={plot.label} />
                          ) : plot.style === "area" ? (
                            <Area key={plot.id} type="monotone" dataKey={`pine_${plot.id}`} stroke={plot.color} strokeWidth={plot.lineWidth} fill={plot.color} fillOpacity={0.15} dot={false} name={plot.label} connectNulls={false} />
                          ) : (
                            <Line key={plot.id} type="monotone" dataKey={`pine_${plot.id}`} stroke={plot.color} strokeWidth={plot.lineWidth} dot={false} name={plot.label} connectNulls={false} />
                          )
                        )}
                        {pineResult.hlines.filter(h => h.pane === "price").map(hl => (
                          <ReferenceLine
                            key={hl.id}
                            y={hl.value}
                            stroke={hl.color}
                            strokeDasharray="6 3"
                            strokeWidth={1}
                            label={{ value: hl.label, fill: hl.color, fontSize: 10, position: "insideTopRight" }}
                          />
                        ))}
                      </ComposedChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </article>

              <div className="grid gap-5 xl:grid-cols-2">
                <article className="rounded-2xl border border-slate-600/75 bg-[#111c30]/88 p-5 shadow-[0_18px_35px_rgba(0,0,0,0.32)]">
                  <h3 className="text-lg font-semibold text-white">{locale === "en" ? "Volume" : "İşlem hacmi"}</h3>
                  <div className="mt-4 h-60">
                    {isLoadingSymbol ? (
                      <Skeleton className="h-full w-full bg-slate-700/55" />
                    ) : commodityChartData.length === 0 ? (
                      <div className="flex h-full items-center justify-center text-xs text-slate-600">{locale === "en" ? "No volume data" : "Hacim verisi yok"}</div>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={commodityChartData}>
                          <CartesianGrid stroke={gridColor} vertical={false} />
                          <XAxis dataKey="label" tick={{ fill: "#cbd5e1", fontSize: 10 }} axisLine={false} tickLine={false} minTickGap={24} />
                          <YAxis tick={{ fill: "#cbd5e1", fontSize: 11 }} axisLine={false} tickLine={false} width={68} />
                          <Tooltip
                            contentStyle={{ backgroundColor: "#0b1423", border: "1px solid rgba(0,212,255,0.24)", borderRadius: 12 }}
                            formatter={(value: number) => [`${Math.round(value / 1_000_000)}M`, locale === "en" ? "Volume" : "Hacim"]}
                          />
                          <Bar dataKey="volume" fill={volumeColor} radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                </article>

                <article className="rounded-2xl border border-slate-600/75 bg-[#111c30]/88 p-5 shadow-[0_18px_35px_rgba(0,0,0,0.32)]">
                  <h3 className="text-lg font-semibold text-white">{locale === "en" ? "Technical panel" : "Teknik panel"}</h3>
                  <div className="mt-4 h-36">
                    {isLoadingSymbol ? (
                      <Skeleton className="h-full w-full bg-slate-700/55" />
                    ) : commodityChartData.length === 0 ? (
                      <div className="flex h-full items-center justify-center text-xs text-slate-600">{locale === "en" ? "No RSI data" : "RSI verisi yok"}</div>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart data={commodityChartData.map((pt, i) => {
                          const overlay: Record<string, number | null> = {};
                          for (const plot of pineResult.plots.filter(p => p.pane === "oscillator")) {
                            const found = plot.data.find(d => d.index === i);
                            overlay[`pine_${plot.id}`] = found?.value ?? null;
                          }
                          for (const fill of pineResult.fills.filter(f => f.pane === "oscillator")) {
                            const v1 = overlay[`pine_${fill.series1Id}`] ?? null;
                            const v2 = overlay[`pine_${fill.series2Id}`] ?? null;
                            if (v1 !== null && v2 !== null) {
                              overlay[`${fill.id}_base`] = Math.min(v1, v2);
                              overlay[`${fill.id}_band`] = Math.max(v1, v2) - Math.min(v1, v2);
                            } else {
                              overlay[`${fill.id}_base`] = null;
                              overlay[`${fill.id}_band`] = null;
                            }
                          }
                          return { ...pt, ...overlay };
                        })}>
                          <CartesianGrid stroke={gridColor} vertical={false} />
                          <XAxis dataKey="label" hide />
                          <YAxis tick={{ fill: "#cbd5e1", fontSize: 10 }} axisLine={false} tickLine={false} width={36} />
                          <Tooltip
                            contentStyle={{ backgroundColor: "#0b1423", border: "1px solid rgba(0,212,255,0.24)", borderRadius: 12 }}
                            formatter={(value: number) => [value.toFixed(2), "RSI"]}
                          />
                          {pineResult.fills.filter(f => f.pane === "oscillator").flatMap(fill => [
                            <Area key={`${fill.id}_base`} type="monotone" dataKey={`${fill.id}_base`} stroke="none" fill="transparent" fillOpacity={0} stackId={fill.id} dot={false} legendType="none" />,
                            <Area key={`${fill.id}_band`} type="monotone" dataKey={`${fill.id}_band`} stroke="none" fill={fill.color} fillOpacity={0.18} stackId={fill.id} dot={false} legendType="none" />,
                          ])}
                          <Line type="monotone" dataKey="rsi" stroke="#34d399" strokeWidth={2} dot={false} name="RSI" />
                          {pineResult.plots.filter(p => p.pane === "oscillator").map(plot =>
                            plot.style === "histogram" ? (
                              <Bar key={plot.id} dataKey={`pine_${plot.id}`} fill={plot.color} opacity={0.8} name={plot.label} />
                            ) : plot.style === "area" ? (
                              <Area key={plot.id} type="monotone" dataKey={`pine_${plot.id}`} stroke={plot.color} strokeWidth={plot.lineWidth} fill={plot.color} fillOpacity={0.15} dot={false} name={plot.label} connectNulls={false} />
                            ) : (
                              <Line key={plot.id} type="monotone" dataKey={`pine_${plot.id}`} stroke={plot.color} strokeWidth={plot.lineWidth} dot={false} name={plot.label} connectNulls={false} />
                            )
                          )}
                          {pineResult.hlines.filter(h => h.pane === "oscillator").map(hl => (
                            <ReferenceLine
                              key={hl.id}
                              y={hl.value}
                              stroke={hl.color}
                              strokeDasharray="6 3"
                              strokeWidth={1}
                              label={{ value: hl.label, fill: hl.color, fontSize: 10, position: "insideTopRight" }}
                            />
                          ))}
                        </ComposedChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                  <div className="mt-4 grid gap-3 sm:grid-cols-3">
                    <div className="rounded-lg border border-slate-600 bg-[#0b1423] p-3">
                      <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">MA20</p>
                      <p className="mt-1 font-mono text-lg text-cyan-100">{commoditySummary.ma20.toFixed(2)}</p>
                    </div>
                    <div className="rounded-lg border border-slate-600 bg-[#0b1423] p-3">
                      <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">MA50</p>
                      <p className="mt-1 font-mono text-lg text-cyan-100">{commoditySummary.ma50.toFixed(2)}</p>
                    </div>
                    <div className="rounded-lg border border-slate-600 bg-[#0b1423] p-3">
                      <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">RSI</p>
                      <p className={`mt-1 font-mono text-lg ${commoditySummary.rsi > 70 ? "text-rose-300" : commoditySummary.rsi < 30 ? "text-emerald-300" : "text-cyan-100"}`}>
                        {commoditySummary.rsi.toFixed(2)}
                      </p>
                    </div>
                  </div>
                </article>
              </div>
            </div>
          </div>

          <section id="indicators" className="mt-6">
            <div className="mb-3 flex items-center gap-2">
              <div className="rounded-lg border border-violet-400/30 bg-violet-400/10 p-1.5">
                <Sliders className="h-3.5 w-3.5 text-violet-300" />
              </div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-violet-200">
                {locale === "en" ? "Indicator Studio" : "Gösterge Stüdyosu"}
              </h3>
            </div>
            <IndicatorStudio
              candles={indicatorCandles}
              onResult={setPineResult}
            />
            {pineResult.plots.length > 0 && (
              <div className="mt-3 rounded-xl border border-slate-700/40 bg-[#0a1525]/60 p-3">
                <p className="mb-2 text-[10px] uppercase tracking-widest text-slate-500">Active overlays</p>
                <div className="flex flex-wrap gap-2">
                  {pineResult.plots.map((plot) => (
                    <span
                      key={plot.id}
                      className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px]"
                      style={{
                        borderColor: `${plot.color}40`,
                        backgroundColor: `${plot.color}10`,
                        color: plot.color,
                      }}
                    >
                      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: plot.color }} />
                      {plot.label} · {plot.pane}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </section>

          <div className="mt-5 grid gap-5 xl:grid-cols-2">
            <article className="rounded-2xl border border-slate-600/75 bg-[#111c30]/88 p-5 shadow-[0_18px_35px_rgba(0,0,0,0.3)]">
              <h3 className="text-lg font-semibold text-white">{locale === "en" ? "Sector context basket" : "Sektör bağlam sepeti"}</h3>
              <div className="mt-4 h-60">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Tooltip
                      contentStyle={{ backgroundColor: "#0b1423", border: "1px solid rgba(0,212,255,0.24)", borderRadius: 12 }}
                      formatter={(value: number, _name, item) => [`${value}%`, item.payload.name]}
                    />
                    <Pie data={sectorContextData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={88} paddingAngle={3}>
                      {sectorContextData.map((entry, index) => (
                        <Cell key={entry.name} fill={donutColors[index % donutColors.length]} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </article>

            <article className="rounded-2xl border border-slate-600/75 bg-[#111c30]/88 p-5 shadow-[0_18px_35px_rgba(0,0,0,0.3)]">
              <h3 className="text-lg font-semibold text-white">{locale === "en" ? "Foreign vs domestic positioning" : "Yabancı ve yerli pozisyonlama"}</h3>
              <div className="mt-4 h-60">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={[...investorOwnership]}>
                    <CartesianGrid stroke={gridColor} vertical={false} />
                    <XAxis dataKey="period" tick={{ fill: "#cbd5e1", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: "#cbd5e1", fontSize: 11 }} axisLine={false} tickLine={false} width={46} />
                    <Tooltip
                      contentStyle={{ backgroundColor: "#0b1423", border: "1px solid rgba(0,212,255,0.24)", borderRadius: 12 }}
                      formatter={(value: number, name: string) => [
                        `${value}%`,
                        name === "foreign" ? (locale === "en" ? "Foreign" : "Yabancı") : locale === "en" ? "Domestic" : "Yerli",
                      ]}
                    />
                    <Legend />
                    <Bar dataKey="foreign" name={locale === "en" ? "Foreign" : "Yabancı"} fill="#22d3ee" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="domestic" name={locale === "en" ? "Domestic" : "Yerli"} fill="#2563eb" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </article>
          </div>
        </section>

        <section id="key-takeaways" className="py-10 md:py-16">
          <SectionHeader eyebrow="Strategic output" title={copy.keyTakeawaysTitle} description={copy.keyTakeawaysIntro} />
          <div className="grid gap-5 lg:grid-cols-[0.95fr_1.05fr]">
            <article className="rounded-2xl border border-slate-600/75 bg-[#111c30]/88 p-6 shadow-[0_16px_45px_rgba(0,0,0,0.32)]">
              <h3 className="text-xl font-semibold text-white">{copy.marketStructureTitle}</h3>
              <p className="mt-4 text-sm leading-8 text-slate-300">{copy.marketStructureBody}</p>
              <div className="mt-6 space-y-4">
                <div className="rounded-xl border border-slate-600 bg-[#0b1423] p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-500">BIST 2024–2026</p>
                  <p className="mt-2 text-lg font-semibold text-white">Domestic capital depth is the core stabilizer.</p>
                  <p className="mt-2 text-sm leading-7 text-slate-300">
                    {locale === "en"
                      ? "Retail participation and issuance breadth support resilience, while foreign trust remains crucial for valuation quality."
                      : "Perakende katılım ve ihraç genişliği dayanıklılığı desteklerken, değerleme kalitesi için yabancı güveni kritik kalmaktadır."}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-600 bg-[#0b1423] p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Simulation posture</p>
                  <p className="mt-2 text-lg font-semibold text-white">
                    {forecastSummary.bullish >= forecastSummary.bearish
                      ? locale === "en"
                        ? "Cautiously constructive"
                        : "Temkinli olumlu"
                      : locale === "en"
                        ? "Defensively selective"
                        : "Savunmacı seçicilik"}
                  </p>
                  <p className="mt-2 text-sm leading-7 text-slate-300">
                    {locale === "en"
                      ? "Current signal mix supports selective risk-taking with strict volatility discipline."
                      : "Mevcut sinyal karması, oynaklık disiplini korunarak seçici risk alımını desteklemektedir."}
                  </p>
                </div>
              </div>
            </article>

            <div className="grid gap-5">
              {localizedRecommendations.map((item) => (
                <article key={item.audience} className="rounded-2xl border border-slate-600/75 bg-[#111c30]/88 p-6 shadow-[0_16px_45px_rgba(0,0,0,0.28)]">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs uppercase tracking-[0.24em] text-cyan-200/70">{copy.recommendationAudience[item.audience]}</p>
                    <ArrowUpRight className="h-5 w-5 text-cyan-200" />
                  </div>
                  <h3 className="mt-3 text-xl font-semibold text-white">{item.title}</h3>
                  <p className="mt-3 text-sm leading-8 text-slate-300">{item.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-700/80 bg-[#0b1220]/95 py-4">
        <div className="container flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          <p>
            {locale === "en" ? "Market data snapshot timestamp:" : "Piyasa verisi zaman damgası:"}{" "}
            <span className="font-mono text-cyan-100">{chartFooterTime}</span>
          </p>
          <p>
            {locale === "en"
              ? `Data source: Yahoo Finance (live · 15-min delay). ${quoteQuery.data ? "Live data active." : "Showing estimated data."}`
              : `Kaynak: Yahoo Finance (canlı · 15 dk gecikme). ${quoteQuery.data ? "Canlı veri aktif." : "Tahmini veri gösteriliyor."}`}
          </p>
        </div>
      </footer>
    </div>
  );
}
