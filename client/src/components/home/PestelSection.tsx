import { SectionHeader } from "./SectionHeader";
import {
  Landmark,
  BadgeDollarSign,
  Users,
  Cpu,
  Leaf,
  Scale,
  type LucideIcon,
} from "lucide-react";

const iconMap: Record<string, LucideIcon> = {
  political: Landmark,
  economic: BadgeDollarSign,
  social: Users,
  technological: Cpu,
  environmental: Leaf,
  legal: Scale,
};

export function PestelSection({
  localizedPestel,
  copy,
}: {
  localizedPestel: any[];
  copy: any;
}) {
  return (
    <section id="pestel" className="py-12 md:py-20">
      <SectionHeader
        eyebrow="Macro landscape"
        title={copy.pestelTitle}
        description={copy.pestelIntro}
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {localizedPestel.map(card => {
          const Icon = iconMap[card.category];
          return (
            <article
              key={card.category}
              className="group relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-6 transition hover:bg-white/10"
            >
              <div className="mb-6 inline-flex rounded-2xl bg-amber-400/10 p-3 text-amber-200">
                {Icon && <Icon className="h-6 w-6" />}
              </div>
              <h3 className="text-xl font-semibold text-white">{card.title}</h3>
              <p className="mt-4 text-sm leading-7 text-slate-300">
                {card.insights}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
