import { trpc } from "@/lib/trpc";
import type { Locale } from "@/lib/bistContent";

type Props = { locale: Locale };

export function TickerTape({ locale }: Props) {
  const { data, isLoading, isError } = trpc.market.bist100List.useQuery(undefined, {
    refetchInterval: 30_000,
    retry: 2,
  });

  const items = (data ?? []).filter(d => d.price !== null);

  return (
    <>
      <style>{`
        @keyframes ticker-scroll {
          from { transform: translateX(0); }
          to   { transform: translateX(-50%); }
        }
        .ticker-track {
          display: flex;
          width: max-content;
          animation: ticker-scroll ${Math.max(40, (items.length || 20) * 2.8)}s linear infinite;
          will-change: transform;
        }
        .ticker-track:hover { animation-play-state: paused; }
      `}</style>

      <div className="relative overflow-hidden border-b border-slate-700/55 bg-[#07101e]/95 py-2 select-none">
        {isLoading && (
          <div className="flex animate-pulse gap-8 px-6">
            {Array.from({ length: 12 }).map((_, i) => (
              <span key={i} className="h-3 w-20 rounded bg-slate-700/50" />
            ))}
          </div>
        )}

        {isError && (
          <div className="px-6 text-xs text-slate-500">
            {locale === "en" ? "Live feed unavailable" : "Canlı akış kullanılamıyor"}
          </div>
        )}

        {!isLoading && !isError && items.length > 0 && (
          <div className="ticker-track">
            {[...items, ...items].map((item, idx) => {
              const chg = item.changePct ?? 0;
              const pos = chg >= 0;
              return (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 border-r border-slate-700/35 px-5 text-[11px] whitespace-nowrap last:border-0"
                >
                  <span className="font-mono font-semibold text-slate-100">{item.symbol}</span>
                  <span className="font-mono text-slate-300">
                    {item.price?.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                  <span className={`font-mono font-medium ${pos ? "text-emerald-400" : "text-rose-400"}`}>
                    {pos ? "▲" : "▼"}{Math.abs(chg).toFixed(2)}%
                  </span>
                </span>
              );
            })}
          </div>
        )}

        <div className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-[#07101e] to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[#07101e] to-transparent" />

        <span className="absolute right-3 top-1/2 -translate-y-1/2 rounded border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-widest text-emerald-400">
          {locale === "en" ? "Live" : "Canlı"}
        </span>
      </div>
    </>
  );
}
