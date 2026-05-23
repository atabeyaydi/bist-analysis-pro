import { SectionHeader } from "./SectionHeader";
import {
  ResponsiveContainer,
  LineChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Line,
} from "recharts";
import type { Locale } from "@/lib/bistContent";
import type { HorizonType } from "@/hooks/home/useHomeData";
import { recentHourlyPerformance } from "@/lib/bistMarketData";

export function ForecastSection({
  locale,
  copy,
  selectedHorizon,
  setSelectedHorizon,
  selectedPanel,
  projectedMovePct,
  projectedIndexLevel,
  indicatorPanels,
  forecastPanels,
}: {
  locale: Locale;
  copy: any;
  selectedHorizon: HorizonType;
  setSelectedHorizon: (h: HorizonType) => void;
  selectedPanel: any;
  projectedMovePct: number;
  projectedIndexLevel: number;
  indicatorPanels: any[];
  forecastPanels: any[];
}) {
  return (
    <section id="forecast" className="py-12 md:py-20">
      <SectionHeader
        eyebrow="Live AI Forecast"
        title={copy.forecastTitle}
        description={copy.forecastIntro}
      />
      <div className="rounded-[2.5rem] border border-amber-300/20 bg-slate-900/60 p-6 shadow-2xl backdrop-blur-xl md:p-10">
        <div className="mb-8 flex flex-wrap items-center gap-4">
          <p className="text-sm font-medium text-slate-400">
            {copy.selectHorizon}:
          </p>
          <div className="flex flex-wrap gap-2">
            {(
              ["1h", "2h", "4h", "1d", "3d", "5d", "7d", "1m"] as HorizonType[]
            ).map(horizon => (
              <button
                key={horizon}
                onClick={() => setSelectedHorizon(horizon)}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                  selectedHorizon === horizon
                    ? "bg-amber-400/20 text-amber-200 ring-1 ring-amber-400/50"
                    : "bg-white/5 text-slate-300 hover:bg-white/10"
                }`}
              >
                {copy.forecastLabels.horizon[horizon]}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-12 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-3xl border border-white/10 bg-slate-950/50 p-6 lg:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-2xl font-bold text-white md:text-3xl">
                  {copy.forecastLabels.horizon[selectedPanel.horizon]}{" "}
                  Projeksiyon
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-400">
                  {locale === "en"
                    ? "Select different time horizons above to see how the model behaves across very short-term noise vs longer signal windows."
                    : "Modelin çok kısa vadeli gürültüye karşı uzun sinyal pencerelerinde nasıl davrandığını görmek için zaman ufku düğmelerini kullanın."}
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
                  {locale === "en" ? "Projected move" : "Projeksiyon hareketi"}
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
              <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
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
                  {panel.drivers.map((driver: any) => (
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
  );
}
