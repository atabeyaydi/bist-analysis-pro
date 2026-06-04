import { memo } from "react";
import { trpc } from "@/lib/trpc";
import type { Locale } from "@/lib/bistContent";

type Props = { locale: Locale };

export const TickerTape = memo(function TickerTape({ locale }: Props) {
  const { data, isLoading, isError } = trpc.market.bist100List.useQuery(undefined, {
    refetchInterval: 30_000,
    retry: 2,
  });

  const items = data ?? [];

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
          animation: ticker-scroll ${Math.max(50, (items.length || 37) * 3.2)}s linear infinite;
          will-change: transform;
        }
        .ticker-track:hover { animation-play-state: paused; }
      `}</style>

      <div className="relative overflow-hidden border-b border-slate-700/45 bg-[#050c18]/95 py-2 select-none">
        {isLoading && (
          <div className="flex animate-pulse gap-6 px-6">
            {Array.from({ length: 14 }).map((_, i) => (
              <span key={i} className="h-5 w-24 rounded-full bg-slate-700/40" />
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
                  className="inline-flex items-center gap-2 px-4 whitespace-nowrap"
                >
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] whitespace-nowrap ${
                      pos
                        ? "border-emerald-500/25 bg-emerald-500/8 text-emerald-300"
                        : "border-rose-500/25 bg-rose-500/8 text-rose-300"
                    }`}
                  >
                    <span className="font-mono font-bold text-slate-100">{item.symbol}</span>
                    <span className="font-mono text-slate-300 text-[10px]">
                      {item.price?.toLocaleString("tr-TR", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </span>
                    <span className={`font-mono font-semibold text-[10px] ${pos ? "text-emerald-400" : "text-rose-400"}`}>
                      {pos ? "▲" : "▼"}
                      {Math.abs(chg).toFixed(2)}%
                    </span>
                  </span>
                </span>
              );
            })}
          </div>
        )}

        <div className="pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-[#050c18] to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-[#050c18] to-transparent" />

        <div className="absolute right-3 top-1/2 flex -translate-y-1/2 items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(34,197,94,0.9)] animate-pulse" />
          <span className="rounded-full border border-emerald-500/35 bg-emerald-500/12 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-widest text-emerald-400">
            {locale === "en" ? "Live" : "Canlı"}
          </span>
        </div>
      </div>
    </>
  );
});
