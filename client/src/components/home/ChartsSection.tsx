import { SectionHeader } from "./SectionHeader";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Legend,
  Bar,
} from "recharts";
import type { Locale } from "@/lib/bistContent";
import { investorOwnership } from "@/lib/bistContent";

const donutColors = ["#f5c56f", "#dba24f", "#8d6d3b", "#4b5563"];
const barColors = { foreign: "#f5c56f", domestic: "#8b7355" };

export function ChartsSection({
  localizedSectorData,
  locale,
  copy,
}: {
  localizedSectorData: any[];
  locale: Locale;
  copy: any;
}) {
  return (
    <section id="charts" className="py-12 md:py-20">
      <SectionHeader
        eyebrow="Market metrics"
        title={copy.marketMetricsTitle}
        description={copy.marketMetricsIntro}
      />
      <div className="grid gap-6 lg:grid-cols-2 lg:gap-10">
        <div className="rounded-[2rem] border border-white/10 bg-slate-900/60 p-6 shadow-2xl backdrop-blur-sm lg:p-8">
          <h3 className="mb-8 text-xl font-semibold text-white">
            {copy.sectorWeightsTitle}
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={localizedSectorData}
                  innerRadius={80}
                  outerRadius={110}
                  paddingAngle={4}
                  dataKey="value"
                  stroke="none"
                >
                  {localizedSectorData.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={donutColors[index % donutColors.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#111827",
                    border: "1px solid rgba(245,197,111,0.18)",
                    borderRadius: 16,
                  }}
                  itemStyle={{ color: "#f8fafc" }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-4 text-xs text-slate-300">
            {localizedSectorData.map((item, index) => (
              <div key={item.name} className="flex items-center gap-2">
                <div
                  className="h-3 w-3 rounded-full"
                  style={{
                    backgroundColor: donutColors[index % donutColors.length],
                  }}
                />
                <span>
                  {item.name} ({item.value}%)
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[2rem] border border-white/10 bg-slate-900/60 p-6 shadow-2xl backdrop-blur-sm lg:p-8">
          <h3 className="mb-8 text-xl font-semibold text-white">
            {copy.ownershipTitle}
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={[...investorOwnership]}
                margin={{ top: 20, right: 0, left: -20, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(255,255,255,0.08)"
                  vertical={false}
                />
                <XAxis
                  dataKey="year"
                  tick={{ fill: "#cbd5e1", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "#cbd5e1", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#111827",
                    border: "1px solid rgba(245,197,111,0.18)",
                    borderRadius: 16,
                  }}
                  cursor={{ fill: "rgba(255,255,255,0.04)" }}
                />
                <Legend wrapperStyle={{ paddingTop: 20 }} />
                <Bar
                  dataKey="foreign"
                  name={locale === "en" ? "Foreign" : "Yabancı"}
                  fill={barColors.foreign}
                  radius={[4, 4, 0, 0]}
                  maxBarSize={48}
                />
                <Bar
                  dataKey="domestic"
                  name={locale === "en" ? "Domestic" : "Yerli"}
                  fill={barColors.domestic}
                  radius={[4, 4, 0, 0]}
                  maxBarSize={48}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </section>
  );
}
