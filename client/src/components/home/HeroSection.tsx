import { heroKpis } from "@/lib/bistContent";
import type { Locale } from "@/lib/bistContent";
import { useEffect, useState } from "react";
import {
  Building2,
  TrendingUp,
  BriefcaseBusiness,
  Banknote,
} from "lucide-react";

const kpiIcons = [Building2, TrendingUp, BriefcaseBusiness, Banknote];
const animatedTargets = {
  marketCap: 19.68,
  bist100: 14201,
  listedCompanies: 575,
  dailyVolume: 184.34,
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

export function HeroSection({ locale, copy }: { locale: Locale; copy: any }) {
  return (
    <section
      id="overview"
      className="grid gap-10 py-12 md:py-20 lg:grid-cols-[1.08fr_0.92fr] lg:items-start"
    >
      <div className="space-y-8">
        <div className="inline-flex items-center gap-3 rounded-full border border-amber-300/15 bg-white/5 px-4 py-2 text-xs text-slate-300">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-500" />
          </span>
          {copy.liveStatus}
        </div>

        <h1 className="text-4xl font-bold tracking-tight text-white md:text-5xl lg:text-6xl lg:leading-[1.1]">
          {copy.heroTitle}
        </h1>
        <p className="max-w-2xl text-lg leading-8 text-slate-300 md:text-xl md:leading-9">
          {copy.heroSubtitle}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {heroKpis.map((kpi, idx) => {
          const Icon = kpiIcons[idx % kpiIcons.length];
          return (
            <div
              key={kpi.key}
              className="group rounded-3xl border border-white/10 bg-slate-900/40 p-6 shadow-xl backdrop-blur-md transition hover:border-amber-300/20 hover:bg-slate-900/60"
            >
              <div className="mb-4 inline-flex rounded-xl bg-amber-400/10 p-3 text-amber-200">
                <Icon className="h-6 w-6" />
              </div>
              <p className="text-sm font-medium text-slate-400">
                {kpi.label[locale]}
              </p>
              <p className="mt-2 text-2xl font-bold text-white md:text-3xl">
                <AnimatedKpiValue
                  metricKey={kpi.key as keyof typeof animatedTargets}
                  locale={locale}
                />
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
