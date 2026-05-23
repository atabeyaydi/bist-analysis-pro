import {
  heroKpis,
  investorOwnership,
  navLabels,
  pageCopy,
  pestelCards,
  recommendations,
  sectorBreakdown,
  swotMatrix,
  type Locale,
} from "@/lib/bistContent";
import {
  historicalPerformance,
  recentHourlyPerformance,
  forecastSeries,
} from "@/lib/bistMarketData";
import {
  generateForecastPanels,
  summarizeSignalBalance,
} from "@/lib/bistForecast";
import type { LucideIcon } from "lucide-react";
import {
  ArrowUpRight,
  BadgeDollarSign,
  Banknote,
  BriefcaseBusiness,
  Building2,
  Cpu,
  Globe2,
  Landmark,
  Leaf,
  Scale,
  ShieldAlert,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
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

const kpiIcons: LucideIcon[] = [
  Building2,
  TrendingUp,
  BriefcaseBusiness,
  Banknote,
];
const donutColors = ["#f5c56f", "#dba24f", "#8d6d3b", "#4b5563"];
const barColors = { foreign: "#f5c56f", domestic: "#8b7355" };
const animatedTargets = {
  marketCap: 19.68,
  bist100: 14201,
  listedCompanies: 575,
  dailyVolume: 184.34,
} as const;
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

function formatAnimatedMetric(
  metricKey: keyof typeof animatedTargets,
  locale: Locale,
  value: number
) {
  if (metricKey === "marketCap")
    return locale === "en"
      ? `TRY ${value.toFixed(2)}T`
      : `${value.toFixed(2).replace(".", ",")} trilyon TL`;
  if (metricKey === "dailyVolume")
    return locale === "en"
      ? `TRY ${value.toFixed(2)}B`
      : `${value.toFixed(2).replace(".", ",")} milyar TL`;
  if (metricKey === "bist100")
    return locale === "en"
      ? Math.round(value).toLocaleString("en-US")
      : Math.round(value).toLocaleString("tr-TR");
  return Math.round(value).toLocaleString(locale === "en" ? "en-US" : "tr-TR");
}

function AnimatedKpiValue({
  metricKey,
  locale,
}: {
  metricKey: keyof typeof animatedTargets;
  locale: Locale;
}) {
  const [value, setValue] = useState(0);
  const target = animatedTargets[metricKey];

  useEffect(() => {
    let frame = 0;
    const totalFrames = 32;
    const interval = window.setInterval(() => {
      frame += 1;
      const progress = frame / totalFrames;
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(target * eased);
      if (frame >= totalFrames) {
        window.clearInterval(interval);
      }
    }, 24);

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
      <span className="inline-flex rounded-full border border-amber-300/20 bg-amber-400/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.28em] text-amber-200/80">
        {eyebrow}
      </span>
      <h2 className="text-3xl font-semibold tracking-tight text-white md:text-4xl">
        {title}
      </h2>
      <p className="text-sm leading-7 text-slate-300 md:text-base">
        {description}
      </p>
    </div>
  );
}

export default function Home() {
  const [locale, setLocale] = useState<Locale>("en");
  const [selectedHorizon, setSelectedHorizon] = useState<
    "1h" | "2h" | "4h" | "1d" | "3d" | "5d" | "7d" | "1m"
  >("3d");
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

  const localizedPestel = pestelCards.map(card => ({
    ...card,
    title: card.title[locale],
    insights: card.insights[locale],
  }));

  const localizedRecommendations = recommendations.map(item => ({
    ...item,
    title: item.title[locale],
    body: item.body[locale],
  }));

  const selectedPanel =
    forecastPanels.find(panel => panel.horizon === selectedHorizon) ??
    forecastPanels[0];
  const latestIndexLevel =
    recentHourlyPerformance[recentHourlyPerformance.length - 1]?.close ??
    Array.from(forecastSeries).at(-1) ??
    0;
  const projectedMovePct = Number(
    (
      selectedPanel.score * horizonMoveMultipliers[selectedPanel.horizon]
    ).toFixed(2)
  );
  const projectedIndexLevel = Number(
    (latestIndexLevel * (1 + projectedMovePct / 100)).toFixed(2)
  );
  const indicatorPanels = [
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
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(circle_at_top,_rgba(245,197,111,0.16),_transparent_30%),linear-gradient(180deg,_#09090b_0%,_#101217_45%,_#09090b_100%)]" />
      <div className="fixed inset-0 -z-10 opacity-[0.08] [background-image:linear-gradient(rgba(255,255,255,0.14)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.14)_1px,transparent_1px)] [background-size:72px_72px]" />

      <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/75 backdrop-blur-xl">
        <div className="container flex flex-col gap-4 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-amber-200/70">
              BIST Analysis Pro
            </p>
            <p className="mt-1 text-sm text-slate-300">
              Borsa Istanbul market intelligence
            </p>
          </div>

          <nav className="flex flex-wrap items-center justify-end gap-2 lg:gap-4">
            {navLabels.en.map(label => (
              <a
                key={label}
                href={`#${label.toLowerCase().replace(/ /g, "-")}`}
                className="rounded-full border border-amber-200/10 bg-slate-900/85 px-3 py-2 text-sm font-medium text-slate-200 no-underline shadow-[0_10px_30px_rgba(0,0,0,0.25)] transition hover:border-amber-300/25 hover:bg-amber-300/10 hover:text-amber-100"
                style={{ textDecoration: "none", color: "#e2e8f0" }}
              >
                {label}
              </a>
            ))}
          </nav>

          <button
            type="button"
            className="rounded-full border border-amber-300/40 bg-slate-900/92 px-4 py-2 text-sm font-semibold tracking-wide text-amber-100 shadow-[0_12px_30px_rgba(0,0,0,0.28)] transition hover:bg-amber-300/20 hover:text-white"
            style={{ color: "#fde68a" }}
            onClick={() =>
              setLocale(current => (current === "en" ? "tr" : "en"))
            }
          >
            {copy.languageToggle}
          </button>
        </div>
      </header>

      <main className="container pb-20">
        <section
          id="overview"
          className="grid gap-10 py-12 md:py-20 lg:grid-cols-[1.08fr_0.92fr] lg:items-start"
        >
          <div className="space-y-8">
            <div className="inline-flex items-center gap-3 rounded-full border border-amber-300/15 bg-white/5 px-4 py-2 text-xs text-slate-300">
              <span className="h-2 w-2 rounded-full bg-amber-300 shadow-[0_0_16px_rgba(245,197,111,0.95)]" />
              {copy.heroEyebrow}
            </div>

            <div className="space-y-5">
              <h1 className="max-w-4xl text-4xl font-semibold leading-tight text-white md:text-6xl md:leading-[1.04]">
                {copy.heroTitle}
              </h1>
              <p className="max-w-3xl text-base leading-8 text-slate-300 md:text-lg">
                {copy.heroBody}
              </p>
            </div>

            <div className="flex flex-wrap gap-3 text-xs text-slate-300">
              <span className="rounded-full border border-amber-200/10 bg-slate-900/76 px-3 py-2 shadow-[0_10px_30px_rgba(0,0,0,0.2)]">
                {copy.sourceBadge}
              </span>
              <span className="rounded-full border border-amber-200/10 bg-slate-900/76 px-3 py-2 shadow-[0_10px_30px_rgba(0,0,0,0.2)]">
                {copy.methodologyBadge}
              </span>
              <span className="rounded-full border border-amber-200/10 bg-slate-900/76 px-3 py-2 shadow-[0_10px_30px_rgba(0,0,0,0.2)]">
                {copy.simulationBadge}
              </span>
            </div>

            <div className="rounded-3xl border border-amber-300/20 bg-slate-900/78 p-6 shadow-[0_30px_90px_rgba(0,0,0,0.42)] backdrop-blur">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-sm uppercase tracking-[0.22em] text-amber-200/70">
                    {copy.overviewTag}
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold text-white md:text-3xl">
                    BIST 100 / XUTUM strategic dashboard
                  </h2>
                </div>
                <div className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-right">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                    Signal balance
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-white">
                    {forecastSummary.averageConfidence}%
                  </p>
                  <p className="text-sm text-slate-400">
                    {forecastSummary.bullish} bullish /{" "}
                    {forecastSummary.neutral} neutral /{" "}
                    {forecastSummary.bearish} bearish
                  </p>
                </div>
              </div>
              <p className="mt-5 text-sm leading-7 text-slate-300">
                {copy.heroSourceLine}
              </p>
              <p className="mt-3 text-xs leading-6 text-slate-400">
                {copy.heroFootnote}
              </p>
            </div>
          </div>

          <div className="grid gap-4 self-start sm:grid-cols-2">
            {heroKpis.map((kpi, index) => {
              const Icon = kpiIcons[index];
              return (
                <div
                  key={kpi.key}
                  className="group relative overflow-hidden rounded-3xl border border-amber-200/10 bg-slate-900/82 p-5 shadow-[0_24px_90px_rgba(0,0,0,0.34)] transition duration-500 hover:-translate-y-1 hover:border-amber-300/30 hover:bg-slate-900/92"
                >
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(245,197,111,0.18),_transparent_34%)] opacity-80" />
                  <div className="relative space-y-5">
                    <div className="flex items-center justify-between">
                      <div className="rounded-2xl border border-amber-300/20 bg-amber-300/10 p-3 text-amber-200">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="text-xs uppercase tracking-[0.22em] text-slate-500">
                        BIST
                      </span>
                    </div>
                    <div>
                      <p className="text-3xl font-semibold tracking-tight text-white md:text-4xl">
                        <AnimatedKpiValue
                          metricKey={kpi.key as keyof typeof animatedTargets}
                          locale={locale}
                        />
                      </p>
                      <p className="mt-2 text-sm font-medium text-slate-200">
                        {kpi.label[locale]}
                      </p>
                      <p className="mt-1 text-sm text-slate-400">
                        {kpi.context[locale]}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section id="pestel" className="py-12 md:py-20">
          <SectionHeader
            eyebrow="Framework"
            title="PESTEL"
            description={copy.pestelIntro}
          />
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {localizedPestel.map(card => {
              const Icon = iconMap[card.key];
              return (
                <article
                  key={card.key}
                  className={`rounded-3xl border border-white/10 bg-gradient-to-br ${card.color} p-6 shadow-[0_18px_60px_rgba(0,0,0,0.22)] backdrop-blur`}
                >
                  <div className="mb-5 flex items-center gap-3">
                    <div className="rounded-2xl border border-amber-200/20 bg-slate-950/40 p-3 text-amber-200">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-xl font-semibold text-white">
                      {card.title}
                    </h3>
                  </div>
                  <div className="space-y-4 text-sm leading-7 text-slate-200">
                    {card.insights.map(insight => (
                      <p key={insight}>{insight}</p>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section id="swot" className="py-12 md:py-20">
          <SectionHeader
            eyebrow="Strategic synthesis"
            title="SWOT"
            description={copy.swotIntro}
          />
          <div className="grid gap-5 md:grid-cols-2">
            {(Object.keys(swotMatrix) as Array<keyof typeof swotMatrix>).map(
              quadrant => {
                const Icon = swotIcons[quadrant];
                return (
                  <article
                    key={quadrant}
                    className="rounded-3xl border border-white/10 bg-slate-900/78 p-6 shadow-[0_18px_60px_rgba(0,0,0,0.28)] backdrop-blur"
                  >
                    <div className="mb-5 flex items-center gap-3">
                      <div className="rounded-2xl border border-amber-300/20 bg-amber-300/10 p-3 text-amber-200">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="text-xl font-semibold text-white">
                        {copy.quadrantLabels[quadrant]}
                      </h3>
                    </div>
                    <div className="space-y-4 text-sm leading-7 text-slate-300">
                      {swotMatrix[quadrant][locale].map(point => (
                        <p key={point}>{point}</p>
                      ))}
                    </div>
                  </article>
                );
              }
            )}
          </div>
        </section>

        <section id="charts" className="py-12 md:py-20">
          <SectionHeader
            eyebrow="Evidence layer"
            title="Charts"
            description={copy.chartsIntro}
          />
          <div className="grid gap-5 xl:grid-cols-[1.12fr_0.88fr]">
            <article className="rounded-3xl border border-white/10 bg-slate-900/80 p-6 shadow-[0_18px_60px_rgba(0,0,0,0.28)] backdrop-blur">
              <div className="mb-6 space-y-2">
                <h3 className="text-xl font-semibold text-white">
                  {copy.chartTitles.historical}
                </h3>
                <p className="text-sm leading-7 text-slate-400">
                  {copy.chartSubtitles.historical}
                </p>
              </div>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={[...historicalPerformance]}>
                    <CartesianGrid
                      stroke="rgba(255,255,255,0.08)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="month"
                      tick={{ fill: "#cbd5e1", fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: "#cbd5e1", fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                      width={72}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#111827",
                        border: "1px solid rgba(245,197,111,0.18)",
                        borderRadius: 16,
                      }}
                      labelStyle={{ color: "#f8fafc" }}
                    />
                    <Line
                      type="monotone"
                      dataKey="close"
                      stroke="#f5c56f"
                      strokeWidth={3}
                      dot={{ r: 0 }}
                      activeDot={{ r: 5 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </article>

            <div className="grid gap-5">
              <article className="rounded-3xl border border-white/10 bg-slate-900/80 p-6 shadow-[0_18px_60px_rgba(0,0,0,0.28)] backdrop-blur">
                <div className="mb-6 space-y-2">
                  <h3 className="text-xl font-semibold text-white">
                    {copy.chartTitles.sectors}
                  </h3>
                  <p className="text-sm leading-7 text-slate-400">
                    {copy.chartSubtitles.sectors}
                  </p>
                </div>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#111827",
                          border: "1px solid rgba(245,197,111,0.18)",
                          borderRadius: 16,
                        }}
                        formatter={(value: number, _name, item) => [
                          `${value}%`,
                          item.payload.name,
                        ]}
                      />
                      <Pie
                        data={localizedSectorData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={72}
                        outerRadius={102}
                        paddingAngle={3}
                      >
                        {localizedSectorData.map((entry, index) => (
                          <Cell
                            key={entry.name}
                            fill={donutColors[index % donutColors.length]}
                          />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {localizedSectorData.map((item, index) => (
                    <div
                      key={item.name}
                      className="rounded-2xl border border-white/8 bg-white/5 px-4 py-3 text-sm text-slate-300"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{
                              backgroundColor:
                                donutColors[index % donutColors.length],
                            }}
                          />
                          <span>{item.name}</span>
                        </div>
                        <span className="font-semibold text-white">
                          {item.value}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </article>

              <article className="rounded-3xl border border-white/10 bg-slate-900/80 p-6 shadow-[0_18px_60px_rgba(0,0,0,0.28)] backdrop-blur">
                <div className="mb-6 space-y-2">
                  <h3 className="text-xl font-semibold text-white">
                    {copy.chartTitles.investors}
                  </h3>
                  <p className="text-sm leading-7 text-slate-400">
                    {copy.chartSubtitles.investors}
                  </p>
                </div>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={[...investorOwnership]}>
                      <CartesianGrid
                        stroke="rgba(255,255,255,0.08)"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="period"
                        tick={{ fill: "#cbd5e1", fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fill: "#cbd5e1", fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                        width={46}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#111827",
                          border: "1px solid rgba(245,197,111,0.18)",
                          borderRadius: 16,
                        }}
                        formatter={(value: number, name: string) => [
                          `${value}%`,
                          name === "foreign"
                            ? locale === "en"
                              ? "Foreign"
                              : "Yabancı"
                            : locale === "en"
                              ? "Domestic"
                              : "Yerli",
                        ]}
                      />
                      <Legend />
                      <Bar
                        dataKey="foreign"
                        name={locale === "en" ? "Foreign" : "Yabancı"}
                        fill={barColors.foreign}
                        radius={[8, 8, 0, 0]}
                      />
                      <Bar
                        dataKey="domestic"
                        name={locale === "en" ? "Domestic" : "Yerli"}
                        fill={barColors.domestic}
                        radius={[8, 8, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </article>
            </div>
          </div>

          <div className="mt-5 rounded-3xl border border-white/10 bg-slate-900/55 p-6 shadow-[0_18px_60px_rgba(0,0,0,0.22)]">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h3 className="text-xl font-semibold text-white">
                  {copy.forecastTitle}
                </h3>
                <p className="mt-2 max-w-3xl text-sm leading-7 text-slate-400">
                  {copy.forecastIntro}
                </p>
              </div>
              <p className="max-w-xl text-sm leading-7 text-slate-400">
                {copy.forecastNote}
              </p>
            </div>

            <div className="mb-8 grid gap-5 xl:grid-cols-[1.08fr_0.92fr]">
              <div>
                <div className="mb-6 flex flex-wrap gap-2">
                  {forecastPanels.map(panel => (
                    <button
                      key={panel.horizon}
                      type="button"
                      onClick={() => setSelectedHorizon(panel.horizon)}
                      className={`rounded-full border px-3 py-2 text-sm transition ${selectedHorizon === panel.horizon ? "border-amber-300/35 bg-amber-300/12 text-amber-100" : "border-white/10 bg-white/5 text-slate-300 hover:border-amber-300/20 hover:text-amber-100"}`}
                    >
                      {copy.forecastLabels.horizon[panel.horizon]}
                    </button>
                  ))}
                </div>

                <div className="rounded-3xl border border-amber-300/18 bg-slate-950/55 p-5 shadow-[0_20px_60px_rgba(0,0,0,0.28)]">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.24em] text-amber-200/70">
                        {copy.forecastLabels.panelTitle}
                      </p>
                      <h4 className="mt-2 text-2xl font-semibold text-white">
                        {copy.forecastLabels.horizon[selectedPanel.horizon]}
                      </h4>
                      <p className="mt-2 text-sm leading-7 text-slate-300">
                        {locale === "en"
                          ? "Use the horizon controls to test how the same public-data model behaves across shorter and longer signal windows."
                          : "Aynı kamu verisi modelinin kısa ve uzun sinyal pencerelerinde nasıl davrandığını görmek için zaman ufku düğmelerini kullanın."}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-sm font-semibold ${selectedPanel.direction === "bullish" ? "bg-emerald-500/15 text-emerald-200" : selectedPanel.direction === "bearish" ? "bg-rose-500/15 text-rose-200" : "bg-slate-500/15 text-slate-200"}`}
                    >
                      {copy.forecastLabels[selectedPanel.action]}
                    </span>
                  </div>

                  <div className="mt-6 grid gap-4 md:grid-cols-3">
                    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                      <p className="text-xs uppercase tracking-[0.24em] text-slate-500">
                        {locale === "en"
                          ? "Projected move"
                          : "Projeksiyon hareketi"}
                      </p>
                      <p className="mt-2 text-2xl font-semibold text-white">
                        {projectedMovePct > 0 ? "+" : ""}
                        {projectedMovePct}%
                      </p>
                      <p className="mt-2 text-sm text-slate-400">
                        {locale === "en"
                          ? "Model-implied directional move"
                          : "Modelin ima ettiği yönsel hareket"}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                      <p className="text-xs uppercase tracking-[0.24em] text-slate-500">
                        {locale === "en"
                          ? "Projected index level"
                          : "Projeksiyon endeks seviyesi"}
                      </p>
                      <p className="mt-2 text-2xl font-semibold text-white">
                        {projectedIndexLevel.toLocaleString(
                          locale === "en" ? "en-US" : "tr-TR"
                        )}
                      </p>
                      <p className="mt-2 text-sm text-slate-400">
                        {locale === "en"
                          ? "Based on the latest public close"
                          : "Güncel kamu kapanışı baz alınmıştır"}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                      <p className="text-xs uppercase tracking-[0.24em] text-slate-500">
                        {copy.forecastLabels.confidence}
                      </p>
                      <p className="mt-2 text-2xl font-semibold text-white">
                        {selectedPanel.confidence}%
                      </p>
                      <p className="mt-2 text-sm text-slate-400">
                        {locale === "en"
                          ? "Composite conviction from four indicators"
                          : "Dört göstergeden türetilen bileşik kanaat"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {indicatorPanels.map(item => (
                  <div
                    key={item.title}
                    className="rounded-3xl border border-white/10 bg-white/5 p-5"
                  >
                    <p className="text-xs uppercase tracking-[0.24em] text-amber-200/70">
                      {item.title}
                    </p>
                    <p className="mt-3 text-2xl font-semibold text-white">
                      {item.value}
                    </p>
                    <p className="mt-2 text-sm leading-7 text-slate-400">
                      {item.body}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mb-8 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={[...recentHourlyPerformance]}>
                  <CartesianGrid
                    stroke="rgba(255,255,255,0.08)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="time"
                    tick={{ fill: "#cbd5e1", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    minTickGap={28}
                  />
                  <YAxis
                    tick={{ fill: "#cbd5e1", fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    width={66}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#111827",
                      border: "1px solid rgba(245,197,111,0.18)",
                      borderRadius: 16,
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="close"
                    stroke="#f5c56f"
                    strokeWidth={2.8}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {forecastPanels.map(panel => (
                <article
                  key={panel.horizon}
                  className="rounded-3xl border border-white/10 bg-white/5 p-5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                      {copy.forecastLabels.horizon[panel.horizon]}
                    </p>
                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                        panel.direction === "bullish"
                          ? "bg-emerald-500/15 text-emerald-200"
                          : panel.direction === "bearish"
                            ? "bg-rose-500/15 text-rose-200"
                            : "bg-slate-500/15 text-slate-200"
                      }`}
                    >
                      {copy.forecastLabels[panel.direction]}
                    </span>
                  </div>

                  <div className="mt-5 grid gap-3 text-sm text-slate-300">
                    <div className="flex items-center justify-between gap-3">
                      <span>{copy.forecastLabels.action}</span>
                      <span className="font-medium text-white">
                        {copy.forecastLabels[panel.action]}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span>{copy.forecastLabels.confidence}</span>
                      <span className="font-medium text-white">
                        {panel.confidence}%
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-white/8">
                      <div
                        className="h-2 rounded-full bg-gradient-to-r from-amber-300 to-amber-500"
                        style={{ width: `${panel.confidence}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span>{copy.forecastLabels.risk}</span>
                      <span className="font-medium text-white">
                        {copy.forecastLabels[panel.riskLevel]}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 border-t border-white/8 pt-4">
                    <p className="mb-3 text-xs uppercase tracking-[0.24em] text-slate-500">
                      {copy.forecastLabels.drivers}
                    </p>
                    <div className="space-y-2 text-sm leading-6 text-slate-300">
                      {panel.drivers.map(driver => (
                        <p key={driver}>
                          {
                            copy.forecastLabels.driversMap[
                              driver as keyof typeof copy.forecastLabels.driversMap
                            ]
                          }
                        </p>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="key-takeaways" className="py-12 md:py-20">
          <SectionHeader
            eyebrow="Strategic output"
            title={copy.keyTakeawaysTitle}
            description={copy.keyTakeawaysIntro}
          />
          <div className="grid gap-5 lg:grid-cols-[0.95fr_1.05fr]">
            <article className="rounded-3xl border border-white/10 bg-slate-900/80 p-6 shadow-[0_18px_60px_rgba(0,0,0,0.28)] backdrop-blur">
              <h3 className="text-xl font-semibold text-white">
                {copy.marketStructureTitle}
              </h3>
              <p className="mt-4 text-sm leading-8 text-slate-300">
                {copy.marketStructureBody}
              </p>
              <div className="mt-6 space-y-4">
                <div className="rounded-2xl border border-white/8 bg-white/5 p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-500">
                    BIST 2024–2026
                  </p>
                  <p className="mt-2 text-lg font-semibold text-white">
                    Domestic capital depth is the core stabilizer.
                  </p>
                  <p className="mt-2 text-sm leading-7 text-slate-300">
                    {locale === "en"
                      ? "Retail participation, issuance activity, and exchange product breadth support resilience, but foreign trust remains crucial for valuation quality and multiple expansion."
                      : "Perakende katılım, ihraç faaliyeti ve ürün çeşitliliği dayanıklılığı destekler; ancak değerleme kalitesi ve çarpan genişlemesi için yabancı güveni kritik önem taşır."}
                  </p>
                </div>
                <div className="rounded-2xl border border-white/8 bg-white/5 p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-500">
                    Simulation posture
                  </p>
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
                      ? "The current panel mix leans constructive on a medium-term basis, but shorter horizons remain sensitive to volatility and should be interpreted with discipline."
                      : "Mevcut panel karması orta vadede temkinli biçimde olumluya işaret etse de kısa vadeli ufuklar oynaklığa duyarlı kalmakta ve disiplinle yorumlanmalıdır."}
                  </p>
                </div>
              </div>
            </article>

            <div className="grid gap-5">
              {localizedRecommendations.map(item => (
                <article
                  key={item.audience}
                  className="rounded-3xl border border-white/10 bg-slate-900/55 p-6 shadow-[0_18px_60px_rgba(0,0,0,0.22)]"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs uppercase tracking-[0.24em] text-amber-200/70">
                      {copy.recommendationAudience[item.audience]}
                    </p>
                    <ArrowUpRight className="h-5 w-5 text-amber-200" />
                  </div>
                  <h3 className="mt-3 text-xl font-semibold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-8 text-slate-300">
                    {item.body}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
