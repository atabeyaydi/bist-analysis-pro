import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import type { Locale } from "@/lib/bistContent";
import { trpc } from "@/lib/trpc";
import { AlertTriangle, ArrowUpDown, ChevronDown, ChevronUp, RefreshCw, Star } from "lucide-react";
import { memo, useCallback, useEffect, useMemo, useState } from "react";

type SortField = "symbol" | "name" | "sector" | "price" | "changePct" | "volume" | "marketCap";
type SortDir   = "asc" | "desc";
type GridTab   = "all" | "watchlist";

const WATCHLIST_KEY = "bist-watchlist-v1";

function loadWatchlist(): Set<string> {
  try {
    const raw = localStorage.getItem(WATCHLIST_KEY);
    if (!raw) return new Set();
    return new Set(JSON.parse(raw) as string[]);
  } catch { return new Set(); }
}

function saveWatchlist(set: Set<string>) {
  try { localStorage.setItem(WATCHLIST_KEY, JSON.stringify(Array.from(set))); } catch { }
}

function fmtPrice(v: number | null): string {
  if (v === null) return "—";
  return v.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function fmtVol(v: number | null): string {
  if (v === null) return "—";
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M`;
  if (v >= 1_000) return `${(v / 1_000).toFixed(0)}K`;
  return String(v);
}

function fmtMktCap(v: number): string {
  if (v >= 1000) return `${(v / 1000).toFixed(2)}T`;
  return `${v}B`;
}

function fmtUpdated(ts: number | null, locale: Locale): string {
  if (!ts) return "—";
  return new Date(ts).toLocaleTimeString(locale === "en" ? "en-GB" : "tr-TR", {
    hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul",
  });
}

type Props = {
  locale: Locale;
  selectedSymbol: string;
  onSelectSymbol: (symbol: string) => void;
};

export const MarketGrid = memo(function MarketGrid({ locale, selectedSymbol, onSelectSymbol }: Props) {
  const { data, isLoading, isError, refetch, dataUpdatedAt } = trpc.market.bist100List.useQuery(undefined, {
    refetchInterval: 30_000,
    retry: 2,
  });

  const [sortField, setSortField] = useState<SortField>("changePct");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [searchTerm, setSearchTerm] = useState("");
  const [tab, setTab] = useState<GridTab>("all");
  const [watchlist, setWatchlist] = useState<Set<string>>(loadWatchlist);

  useEffect(() => { saveWatchlist(watchlist); }, [watchlist]);

  const toggleStar = useCallback((symbol: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setWatchlist(prev => {
      const next = new Set(prev);
      if (next.has(symbol)) next.delete(symbol);
      else next.add(symbol);
      return next;
    });
  }, []);

  const handleSort = useCallback((field: SortField) => {
    setSortField(prev => {
      if (prev === field) { setSortDir(d => d === "asc" ? "desc" : "asc"); return field; }
      setSortDir("desc");
      return field;
    });
  }, []);

  const rows = useMemo(() => {
    if (!data) return [];

    let filtered = data;

    if (tab === "watchlist") {
      filtered = filtered.filter(d => watchlist.has(d.symbol));
    }

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      filtered = filtered.filter(d =>
        d.symbol.toLowerCase().includes(q) ||
        d.name[locale].toLowerCase().includes(q) ||
        d.sector[locale].toLowerCase().includes(q),
      );
    }

    return [...filtered].sort((a, b) => {
      let va: number | string = 0;
      let vb: number | string = 0;

      switch (sortField) {
        case "symbol":     va = a.symbol;                  vb = b.symbol;                  break;
        case "name":       va = a.name[locale];             vb = b.name[locale];             break;
        case "sector":     va = a.sector[locale];           vb = b.sector[locale];           break;
        case "price":      va = a.price ?? -Infinity;       vb = b.price ?? -Infinity;       break;
        case "changePct":  va = a.changePct ?? -Infinity;   vb = b.changePct ?? -Infinity;   break;
        case "volume":     va = a.volume ?? -Infinity;      vb = b.volume ?? -Infinity;      break;
        case "marketCap":  va = a.marketCapBillionTry;      vb = b.marketCapBillionTry;      break;
      }

      const cmp = typeof va === "string" ? va.localeCompare(vb as string) : (va as number) - (vb as number);
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [data, tab, searchTerm, sortField, sortDir, watchlist, locale]);

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <ArrowUpDown className="ml-1 inline h-3 w-3 text-slate-600" />;
    return sortDir === "asc"
      ? <ChevronUp className="ml-1 inline h-3 w-3 text-cyan-400" />
      : <ChevronDown className="ml-1 inline h-3 w-3 text-cyan-400" />;
  };

  const thCls = "cursor-pointer select-none whitespace-nowrap px-3 py-2.5 text-left text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400 hover:text-cyan-200 transition";

  const labels = {
    en: {
      all: "All", watchlist: "Watchlist", search: "Search symbol or company…",
      cols: { symbol: "Symbol", name: "Company", sector: "Sector", price: "Price (TRY)", changePct: "Chg %", volume: "Volume", marketCap: "Mkt Cap" },
      loading: "Loading market data…", error: "Failed to load market data", retry: "Retry",
      noResults: "No symbols match your filter.", updated: "Updated",
    },
    tr: {
      all: "Tümü", watchlist: "İzleme Listesi", search: "Sembol veya şirket ara…",
      cols: { symbol: "Sembol", name: "Şirket", sector: "Sektör", price: "Fiyat (TL)", changePct: "Değ %", volume: "Hacim", marketCap: "Piyasa Değ." },
      loading: "Piyasa verisi yükleniyor…", error: "Piyasa verisi yüklenemedi", retry: "Tekrar Dene",
      noResults: "Filtreyle eşleşen sembol yok.", updated: "Güncelleme",
    },
  };
  const t = labels[locale];

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-700/70 bg-[#0d1829]/90 shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-700/55 bg-[#0a1220]/80 px-4 py-3">
        <div className="flex gap-1.5">
          {(["all", "watchlist"] as GridTab[]).map(t2 => (
            <button
              key={t2}
              type="button"
              onClick={() => setTab(t2)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                tab === t2
                  ? "bg-cyan-400/15 text-cyan-100 border border-cyan-400/35 shadow-[0_0_12px_rgba(0,212,255,0.15)]"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {t2 === "all" ? t.all : (
                <span className="inline-flex items-center gap-1">
                  <Star className="h-3 w-3" /> {t.watchlist}
                  {watchlist.size > 0 && <span className="ml-1 rounded-full bg-amber-500/20 px-1.5 text-[10px] text-amber-300">{watchlist.size}</span>}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          {dataUpdatedAt > 0 && (
            <span className="text-[10px] text-slate-500">
              {t.updated}: <span className="text-slate-400">{fmtUpdated(dataUpdatedAt, locale)}</span>
            </span>
          )}
          <div className="relative w-64">
            <Input
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder={t.search}
              className="h-8 border-slate-700/70 bg-[#0b1423] pl-3 text-xs text-slate-200 placeholder:text-slate-600 focus-visible:ring-cyan-400/30"
            />
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-700/45 bg-[#090f1c]/60">
              <th className="w-8 px-2 py-2.5" />
              {(["symbol","name","sector","price","changePct","volume","marketCap"] as SortField[]).map(f => (
                <th key={f} className={thCls} onClick={() => handleSort(f)}>
                  {t.cols[f]}<SortIcon field={f} />
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {isLoading && Array.from({ length: 8 }).map((_, i) => (
              <tr key={i} className="border-b border-slate-700/20">
                <td className="px-2 py-2"><Skeleton className="h-4 w-4 rounded bg-slate-700/40" /></td>
                {Array.from({ length: 7 }).map((__, j) => (
                  <td key={j} className="px-3 py-2"><Skeleton className="h-4 rounded bg-slate-700/40" style={{ width: `${60 + (j * 17) % 60}px` }} /></td>
                ))}
              </tr>
            ))}

            {isError && (
              <tr>
                <td colSpan={8} className="py-12 text-center">
                  <div className="flex flex-col items-center gap-3">
                    <AlertTriangle className="h-8 w-8 text-rose-400/70" />
                    <p className="text-sm text-slate-400">{t.error}</p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => refetch()}
                      className="border-slate-600 bg-[#111c30] text-slate-200 hover:bg-[#1a2b45] hover:text-cyan-100"
                    >
                      <RefreshCw className="mr-1.5 h-3.5 w-3.5" />{t.retry}
                    </Button>
                  </div>
                </td>
              </tr>
            )}

            {!isLoading && !isError && rows.length === 0 && (
              <tr>
                <td colSpan={8} className="py-10 text-center text-sm text-slate-500">{t.noResults}</td>
              </tr>
            )}

            {!isLoading && !isError && rows.map(row => {
              const active = row.symbol === selectedSymbol;
              const chg = row.changePct ?? 0;
              const pos = chg >= 0;
              const starred = watchlist.has(row.symbol);
              return (
                <tr
                  key={row.symbol}
                  onClick={() => onSelectSymbol(row.symbol)}
                  className={`cursor-pointer border-b border-slate-700/20 transition-colors duration-75 ${
                    active
                      ? "bg-cyan-400/8 border-l-2 border-l-cyan-400/60"
                      : "hover:bg-slate-700/15"
                  }`}
                >
                  <td className="px-2 py-2">
                    <button
                      type="button"
                      onClick={e => toggleStar(row.symbol, e)}
                      className={`rounded p-0.5 transition ${starred ? "text-amber-400" : "text-slate-600 hover:text-amber-400/70"}`}
                      aria-label={starred ? "Remove from watchlist" : "Add to watchlist"}
                    >
                      <Star className="h-3.5 w-3.5" fill={starred ? "currentColor" : "none"} />
                    </button>
                  </td>

                  <td className="px-3 py-2.5">
                    <span className={`font-mono text-xs font-bold ${active ? "text-cyan-200" : "text-slate-100"}`}>
                      {row.symbol}
                    </span>
                  </td>

                  <td className="max-w-[160px] truncate px-3 py-2.5 text-xs text-slate-300">
                    {row.name[locale]}
                  </td>

                  <td className="px-3 py-2.5 text-xs text-slate-400">{row.sector[locale]}</td>

                  <td className="px-3 py-2.5 text-right">
                    <span className="font-mono text-xs font-semibold text-white">
                      {fmtPrice(row.price)}
                    </span>
                  </td>

                  <td className="px-3 py-2.5 text-right">
                    {row.changePct !== null ? (
                      <span className={`inline-flex items-center gap-0.5 font-mono text-xs font-semibold ${pos ? "text-emerald-400" : "text-rose-400"}`}>
                        {pos ? "▲" : "▼"}{Math.abs(chg).toFixed(2)}%
                      </span>
                    ) : <span className="text-xs text-slate-600">—</span>}
                  </td>

                  <td className="px-3 py-2.5 text-right">
                    <span className="font-mono text-xs text-slate-400">{fmtVol(row.volume)}</span>
                  </td>

                  <td className="px-3 py-2.5 text-right">
                    <span className="font-mono text-xs text-slate-400">{fmtMktCap(row.marketCapBillionTry)}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {!isLoading && !isError && data && (
        <div className="flex items-center justify-between border-t border-slate-700/35 bg-[#090f1c]/60 px-4 py-2 text-[10px] text-slate-600">
          <span>{rows.length} {locale === "en" ? "symbols shown" : "sembol gösteriliyor"}</span>
          <span>{locale === "en" ? "15-min delayed · Yahoo Finance" : "15 dk gecikmeli · Yahoo Finance"}</span>
        </div>
      )}
    </div>
  );
});
