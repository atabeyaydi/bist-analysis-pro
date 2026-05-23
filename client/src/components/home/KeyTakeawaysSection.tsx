import { SectionHeader } from "./SectionHeader";
import { ArrowUpRight } from "lucide-react";
import type { Locale } from "@/lib/bistContent";

export function KeyTakeawaysSection({
  locale,
  copy,
  forecastSummary,
  localizedRecommendations,
}: {
  locale: Locale;
  copy: any;
  forecastSummary: any;
  localizedRecommendations: any[];
}) {
  return (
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
  );
}
