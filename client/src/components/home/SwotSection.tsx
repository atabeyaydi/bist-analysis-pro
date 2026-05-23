import { SectionHeader } from "./SectionHeader";
import {
  TrendingUp,
  ShieldAlert,
  Sparkles,
  Globe2,
  type LucideIcon,
} from "lucide-react";
import type { Locale } from "@/lib/bistContent";
import { swotMatrix } from "@/lib/bistContent";

const swotIcons: Record<string, LucideIcon> = {
  strengths: TrendingUp,
  weaknesses: ShieldAlert,
  opportunities: Sparkles,
  threats: Globe2,
};

export function SwotSection({ locale, copy }: { locale: Locale; copy: any }) {
  return (
    <section id="swot" className="py-12 md:py-20">
      <SectionHeader
        eyebrow="Structural profile"
        title={copy.swotTitle}
        description={copy.swotIntro}
      />
      <div className="grid gap-6 md:grid-cols-2 lg:gap-8">
        {(Object.keys(swotMatrix) as Array<keyof typeof swotMatrix>).map(
          category => {
            const Icon = swotIcons[category as string];
            return (
              <div
                key={category}
                className="rounded-[2rem] border border-white/10 bg-slate-900/60 p-6 shadow-2xl backdrop-blur-sm lg:p-8"
              >
                <div className="mb-6 flex items-center gap-4">
                  <div
                    className={`rounded-2xl p-3 ${
                      category === "strengths" || category === "opportunities"
                        ? "bg-emerald-500/10 text-emerald-300"
                        : "bg-rose-500/10 text-rose-300"
                    }`}
                  >
                    {Icon && <Icon className="h-6 w-6" />}
                  </div>
                  <h3 className="text-lg font-semibold uppercase tracking-widest text-white">
                    {copy.swotCategories[category]}
                  </h3>
                </div>
                <ul className="space-y-4">
                  {swotMatrix[category][locale].map(
                    (point: string, idx: number) => (
                      <li
                        key={idx}
                        className="flex gap-4 text-sm leading-7 text-slate-300"
                      >
                        <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-600" />
                        <span>{point}</span>
                      </li>
                    )
                  )}
                </ul>
              </div>
            );
          }
        )}
      </div>
    </section>
  );
}
