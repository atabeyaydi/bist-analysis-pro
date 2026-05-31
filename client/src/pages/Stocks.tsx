import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import type { Locale } from "@/lib/bistContent";
import { trpc } from "@/lib/trpc";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpDown,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Star,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";

type SortField = "symbol" | "name" | "sector" | "price" | "changePct" | "volume" | "marketCap";
type SortDir = "asc" | "desc";

const WATCHLIST_KEY = "bist-watchlist-v1";
const SCREENER_STATE_KEY = "bist-screener-state-v1";
const PAGE_SIZE = 25;

type ScreenerState = {
  searchTerm: string;
  sectorFilter: string;
  sortField: SortField;
  sortDir: SortDir;
  page: number;
};

function loadScreenerState(): ScreenerState {
  try {
    const raw = localStorage.getItem(SCREENER_STATE_KEY);
    if (!raw) return { searchTerm: "", sectorFilter: "all", sortField: "changePct", sortDir: "desc", page: 1 };
    return JSON.parse(raw) as ScreenerState;
  } catch {
    return { searchTerm: "", sectorFilter: "all", sortField: "changePct", sortDir: "desc", page: 1 };
  }
}

function saveScreenerState(state: ScreenerState) {
  try {
    localStorage.setItem(SCREENER_STATE_KEY, JSON.stringify(state));
  } catch {}
}

function loadWatchlist(): Set<string> {
  try {
    const raw = localStorage.getItem(WATCHLIST_KEY);
    if (!raw) return new Set();
    return new Set(JSON.parse(raw) as string[]);
  } catch {
    return new Set();
  }
}

function saveWatchlist(set: Set<string>) {
  try {
    localStorage.setItem(WATCHLIST_KEY, JSON.stringify(Array.from(set)));
  } catch {}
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

function Sparkline({ changes }: { changes: number[] }) {
  if (changes.length < 2) return null;
  const min = Math.min(...changes);
  const max = Math.max(...changes);
  const range = max - min || 1;
  const w = 64;
  const h = 28;
  const pts = changes.map((v, i) => {
    const x = (i / (changes.length - 1)) * w;
    const y = h - ((v - min) / range) * h;
    return `${x},${y}`;
  });
  const isUp = changes[changes.length - 1] >= changes[0];
  const color = isUp ? "#22c55e" : "#ef4444";
  return (
    <svg width={w} height={h} className="overflow-visible">
      <polyline
        points={pts.join(" ")}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const sectorColors: Record<string, string> = {
  Banking: "bg-blue-500/15 text-blue-300 border-blue-500/30",
  Airlines: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30",
  Automotive: "bg-purple-500/15 text-purple-300 border-purple-500/30",
  Steel: "bg-orange-500/15 text-orange-300 border-orange-500/30",
  Retail: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  Telecom: "bg-violet-500/15 text-violet-300 border-violet-500/30",
  Energy: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  Defense: "bg-rose-500/15 text-rose-300 border-rose-500/30",
  Conglomerate: "bg-teal-500/15 text-teal-300 border-teal-500/30",
};

function getSectorColor(sector: string): string {
  for (const [key, cls] of Object.entries(sectorColors)) {
    if (sector.includes(key)) return cls;
  }
  return "bg-slate-500/15 text-slate-300 border-slate-500/30";
}

export default function Stocks() {
  const [, setLocation] = useLocation();
  const [locale] = useState<Locale>("en");

  const initialState = useMemo(() => loadScreenerState(), []);
  const [sortField, setSortField] = useState<SortField>(initialState.sortField);
  const [sortDir, setSortDir] = useState<SortDir>(initialState.sortDir);
  const [searchTerm, setSearchTerm] = useState(initialState.searchTerm);
  const [sectorFilter, setSectorFilter] = useState(initialState.sectorFilter);
  const [page, setPage] = useState(initialState.page);
  const [watchlist, setWatchlist] = useState<Set<string>>(loadWatchlist);

  useEffect(() => {
    saveWatchlist(watchlist);
  }, [watchlist]);

  useEffect(() => {
    saveScreenerState({ searchTerm, sectorFilter, sortField, sortDir, page });
  }, [searchTerm, sectorFilter, sortField, sortDir, page]);

  const { data, isLoading, isError, refetch } = trpc.market.bist100List.useQuery(undefined, {
    refetchInterval: 30_000,
    retry: 2,
  });

  const toggleStar = useCallback((symbol: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setWatchlist((prev) => {
      const next = new Set(prev);
      if (next.has(symbol)) next.delete(symbol);
      else next.add(symbol);
      return next;
    });
  }, []);

  const handleSort = useCallback((field: SortField) => {
    setSortField((prev) => {
      if (prev === field) {
        setSortDir((d) => (d === "asc" ? "desc" : "asc"));
        return field;
      }
      setSortDir("desc");
      return field;
    });
  }, []);

  const sectors = useMemo(() => {
    if (!data) return ["all"];
    const set = new Set(data.map((d) => d.sector.en));
    return ["all", ...Array.from(set).sort()];
  }, [data]);

  const rows = useMemo(() => {
    if (!data) return [];
    let filtered = data;

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (d) =>
          d.symbol.toLowerCase().includes(q) ||
          d.name[locale].toLowerCase().includes(q) ||
          d.sector[locale].toLowerCase().includes(q),
      );
    }

    if (sectorFilter !== "all") {
      filtered = filtered.filter((d) => d.sector.en === sectorFilter);
    }

    return [...filtered].sort((a, b) => {
      let va: number | string = 0;
      let vb: number | string = 0;

      switch (sortField) {
        case "symbol":
          va = a.symbol;
          vb = b.symbol;
          break;
        case "name":
          va = a.name[locale];
          vb = b.name[locale];
          break;
        case "sector":
          va = a.sector[locale];
          vb = b.sector[locale];
          break;
        case "price":
          va = a.price ?? -Infinity;
          vb = b.price ?? -Infinity;
          break;
        case "changePct":
          va = a.changePct ?? -Infinity;
          vb = b.changePct ?? -Infinity;
          break;
        case "volume":
          va = a.volume ?? -Infinity;
          vb = b.volume ?? -Infinity;
          break;
        case "marketCap":
          va = a.marketCapBillionTry;
          vb = b.marketCapBillionTry;
          break;
      }

      const cmp =
        typeof va === "string" ? va.localeCompare(vb as string) : (va as number) - (vb as number);
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [data, searchTerm, sectorFilter, sortField, sortDir, locale]);

  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const pageRows = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const stats = useMemo(() => {
    if (!data) return null;
    const gainers = data.filter((d) => (d.changePct ?? 0) > 0).length;
    const losers = data.filter((d) => (d.changePct ?? 0) < 0).length;
    const avgChange =
      data.reduce((s, d) => s + (d.changePct ?? 0), 0) / (data.length || 1);
    return { gainers, losers, avgChange };
  }, [data]);

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <ArrowUpDown className="ml-1 inline h-3 w-3 text-slate-600" />;
    return sortDir === "asc" ? (
      <ChevronUp className="ml-1 inline h-3 w-3 text-cyan-400" />
    ) : (
      <ChevronDown className="ml-1 inline h-3 w-3 text-cyan-400" />
    );
  };

  const thCls =
    "cursor-pointer select-none whitespace-nowrap px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400 hover:text-cyan-200 transition";

  return (
    <div className="min-h-screen bg-[#050c18] text-foreground">
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(circle_at_10%_10%,_rgba(0,212,255,0.12),_transparent_40%),radial-gradient(circle_at_90%_90%,_rgba(124,58,237,0.1),_transparent_40%),linear-gradient(180deg,#050c18_0%,#0a1628_100%)]" />
      <div className="fixed inset-0 -z-10 opacity-[0.05] [background-image:linear-gradient(rgba(148,163,184,0.3)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.3)_1px,transparent_1px)] [background-size:40px_40px]" />

      <header className="sticky top-0 z-50 border-b border-slate-700/60 bg-[#050c18]/92 backdrop-blur-xl">
        <div className="container flex items-center gap-4 py-4">
          <button
            type="button"
            onClick={() => setLocation("/")}
            className="flex items-center gap-2 rounded-full border border-slate-700/70 bg-slate-800/50 px-3 py-1.5 text-xs text-slate-300 transition hover:border-cyan-400/40 hover:text-cyan-100"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Dashboard
          </button>
          <div className="flex-1">
            <h1 className="font-mono text-sm font-bold tracking-widest text-cyan-100 uppercase">
              BIST100 Stock Screener
            </h1>
          </div>
          <div className="flex gap-3">
            {stats && (
              <>
                <span className="hidden items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-300 sm:flex">
                  <TrendingUp className="h-3 w-3" />
                  {stats.gainers} gainers
                </span>
                <span className="hidden items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-3 py-1 text-xs text-rose-300 sm:flex">
                  <TrendingDown className="h-3 w-3" />
                  {stats.losers} losers
                </span>
                <span
                  className={`hidden rounded-full border px-3 py-1 text-xs sm:block ${stats.avgChange >= 0 ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300" : "border-rose-500/30 bg-rose-500/10 text-rose-300"}`}
                >
                  Avg {stats.avgChange >= 0 ? "+" : ""}
                  {stats.avgChange.toFixed(2)}%
                </span>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="container pb-16 pt-6">
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Input
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }}
              placeholder="Search symbol, company…"
              className="border-slate-700/70 bg-[#0b1628]/80 pl-3 text-sm text-slate-200 placeholder:text-slate-600 focus-visible:ring-cyan-400/30 backdrop-blur"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {sectors.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => { setSectorFilter(s); setPage(1); }}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                  sectorFilter === s
                    ? "border-cyan-400/50 bg-cyan-400/15 text-cyan-100 shadow-[0_0_12px_rgba(0,212,255,0.2)]"
                    : "border-slate-700/60 bg-slate-800/40 text-slate-400 hover:border-cyan-400/30 hover:text-slate-200"
                }`}
              >
                {s === "all" ? "All Sectors" : s}
              </button>
            ))}
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            className="ml-auto border-slate-700/60 bg-slate-800/40 text-slate-300 hover:border-cyan-400/30 hover:text-cyan-100"
          >
            <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
            Refresh
          </Button>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-700/50 bg-[#0a1525]/80 shadow-[0_24px_60px_rgba(0,0,0,0.5)] backdrop-blur-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-700/40 bg-[#07101e]/70">
                  <th className="w-8 px-2 py-3" />
                  {(
                    [
                      ["symbol", "Symbol"],
                      ["name", "Company"],
                      ["sector", "Sector"],
                      ["price", "Price (TRY)"],
                      ["changePct", "Chg %"],
                      ["volume", "Volume"],
                      ["marketCap", "Mkt Cap"],
                    ] as [SortField, string][]
                  ).map(([field, label]) => (
                    <th
                      key={field}
                      className={thCls}
                      onClick={() => handleSort(field)}
                    >
                      {label}
                      <SortIcon field={field} />
                    </th>
                  ))}
                  <th className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                    Trend
                  </th>
                </tr>
              </thead>

              <tbody>
                {isLoading &&
                  Array.from({ length: 12 }).map((_, i) => (
                    <tr key={i} className="border-b border-slate-700/15">
                      <td className="px-2 py-2.5">
                        <Skeleton className="h-4 w-4 rounded bg-slate-700/40" />
                      </td>
                      {Array.from({ length: 8 }).map((__, j) => (
                        <td key={j} className="px-3 py-2.5">
                          <Skeleton
                            className="h-4 rounded bg-slate-700/40"
                            style={{ width: `${55 + (j * 19) % 55}px` }}
                          />
                        </td>
                      ))}
                    </tr>
                  ))}

                {isError && (
                  <tr>
                    <td colSpan={9} className="py-16 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <AlertTriangle className="h-8 w-8 text-rose-400/70" />
                        <p className="text-sm text-slate-400">Failed to load market data</p>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => refetch()}
                          className="border-slate-600 bg-[#111c30] text-slate-200"
                        >
                          <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
                          Retry
                        </Button>
                      </div>
                    </td>
                  </tr>
                )}

                {!isLoading && !isError && rows.length === 0 && (
                  <tr>
                    <td colSpan={9} className="py-12 text-center text-sm text-slate-500">
                      No symbols match your filter.
                    </td>
                  </tr>
                )}

                {!isLoading &&
                  !isError &&
                  pageRows.map((row) => {
                    const chg = row.changePct ?? 0;
                    const pos = chg >= 0;
                    const starred = watchlist.has(row.symbol);

                    const sparkChanges = [
                      row.open ?? row.price ?? 0,
                      ((row.open ?? 0) + (row.high ?? row.open ?? 0)) / 2,
                      row.low ?? row.open ?? 0,
                      ((row.low ?? 0) + (row.high ?? 0)) / 2,
                      row.high ?? row.open ?? 0,
                      row.previousClose ?? row.price ?? 0,
                      row.price ?? 0,
                    ].filter((v) => v > 0);

                    return (
                      <tr
                        key={row.symbol}
                        onClick={() => setLocation(`/stocks/${row.symbol}`)}
                        className="cursor-pointer border-b border-slate-700/15 transition-colors duration-75 hover:bg-cyan-400/5"
                      >
                        <td className="px-2 py-2.5">
                          <button
                            type="button"
                            onClick={(e) => toggleStar(row.symbol, e)}
                            className={`rounded p-0.5 transition ${starred ? "text-amber-400" : "text-slate-600 hover:text-amber-400/70"}`}
                          >
                            <Star
                              className="h-3.5 w-3.5"
                              fill={starred ? "currentColor" : "none"}
                            />
                          </button>
                        </td>

                        <td className="px-3 py-2.5">
                          <span className="font-mono text-xs font-bold text-slate-100">
                            {row.symbol}
                          </span>
                        </td>

                        <td className="max-w-[160px] truncate px-3 py-2.5 text-xs text-slate-300">
                          {row.name[locale]}
                        </td>

                        <td className="px-3 py-2.5">
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${getSectorColor(row.sector.en)}`}
                          >
                            {row.sector.en}
                          </span>
                        </td>

                        <td className="px-3 py-2.5 text-right">
                          <span className="font-mono text-xs font-semibold text-white">
                            {fmtPrice(row.price)}
                          </span>
                        </td>

                        <td className="px-3 py-2.5 text-right">
                          {row.changePct !== null ? (
                            <span
                              className={`inline-flex items-center gap-0.5 rounded-full border px-2 py-0.5 font-mono text-[11px] font-semibold ${
                                pos
                                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                                  : "border-rose-500/30 bg-rose-500/10 text-rose-400"
                              }`}
                            >
                              {pos ? "▲" : "▼"}
                              {Math.abs(chg).toFixed(2)}%
                            </span>
                          ) : (
                            <span className="text-xs text-slate-600">—</span>
                          )}
                        </td>

                        <td className="px-3 py-2.5 text-right">
                          <span className="font-mono text-xs text-slate-400">
                            {fmtVol(row.volume)}
                          </span>
                        </td>

                        <td className="px-3 py-2.5 text-right">
                          <span className="font-mono text-xs text-slate-400">
                            {fmtMktCap(row.marketCapBillionTry)}
                          </span>
                        </td>

                        <td className="px-3 py-2.5">
                          <Sparkline changes={sparkChanges} />
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>

          {!isLoading && !isError && data && (
            <div className="flex items-center justify-between border-t border-slate-700/30 bg-[#060e1b]/60 px-4 py-3">
              <span className="text-[10px] text-slate-500">
                {rows.length} stocks · page {page}/{totalPages} ·{" "}
                <span className="text-slate-400">15-min delayed · Yahoo Finance</span>
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded-lg border border-slate-700/50 bg-slate-800/50 px-3 py-1 text-xs text-slate-300 transition disabled:opacity-40 hover:border-cyan-400/30 hover:text-cyan-100"
                >
                  Prev
                </button>
                {Array.from({ length: totalPages }).map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setPage(i + 1)}
                    className={`rounded-lg border px-3 py-1 text-xs transition ${
                      page === i + 1
                        ? "border-cyan-400/50 bg-cyan-400/15 text-cyan-100"
                        : "border-slate-700/50 bg-slate-800/50 text-slate-400 hover:border-cyan-400/30"
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="rounded-lg border border-slate-700/50 bg-slate-800/50 px-3 py-1 text-xs text-slate-300 transition disabled:opacity-40 hover:border-cyan-400/30 hover:text-cyan-100"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
