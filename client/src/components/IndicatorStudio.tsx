import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { buildIndicatorSnippet, interpretPine, type OHLCVPoint, type PlotSeries, type HLine, type InterpreterResult } from "@/lib/pineInterpreter";
import CodeMirror from "@uiw/react-codemirror";
import { javascript } from "@codemirror/lang-javascript";
import { oneDark } from "@codemirror/theme-one-dark";
import { memo } from "react";
import {
  Activity,
  BarChart2,
  ChevronDown,
  ChevronUp,
  Code2,
  FilePlus,
  Play,
  Save,
  Sliders,
  ToggleLeft,
  ToggleRight,
  TrendingUp,
  Waves,
  X,
  AlertCircle,
} from "lucide-react";
import { useState, useCallback, useRef } from "react";

type Tab = "picker" | "editor";

type IndicatorDef = {
  id: string;
  label: string;
  icon: React.ElementType;
  color: string;
  pane: "price" | "oscillator";
  params: Array<{
    key: string;
    label: string;
    min: number;
    max: number;
    step: number;
    default: number;
  }>;
};

const INDICATORS: IndicatorDef[] = [
  {
    id: "EMA",
    label: "EMA",
    icon: TrendingUp,
    color: "#00d4ff",
    pane: "price",
    params: [{ key: "length", label: "Length", min: 2, max: 200, step: 1, default: 20 }],
  },
  {
    id: "RSI",
    label: "RSI",
    icon: Activity,
    color: "#22c55e",
    pane: "oscillator",
    params: [{ key: "length", label: "Length", min: 2, max: 50, step: 1, default: 14 }],
  },
  {
    id: "MACD",
    label: "MACD",
    icon: Waves,
    color: "#7c3aed",
    pane: "oscillator",
    params: [
      { key: "fast", label: "Fast", min: 2, max: 50, step: 1, default: 12 },
      { key: "slow", label: "Slow", min: 5, max: 100, step: 1, default: 26 },
      { key: "signal", label: "Signal", min: 2, max: 30, step: 1, default: 9 },
    ],
  },
  {
    id: "BB",
    label: "Bollinger Bands",
    icon: BarChart2,
    color: "#3b82f6",
    pane: "price",
    params: [
      { key: "length", label: "Length", min: 5, max: 100, step: 1, default: 20 },
      { key: "mult", label: "Multiplier", min: 0.5, max: 4, step: 0.1, default: 2 },
    ],
  },
  {
    id: "VWAP",
    label: "VWAP",
    icon: TrendingUp,
    color: "#a78bfa",
    pane: "price",
    params: [],
  },
  {
    id: "ATR",
    label: "ATR",
    icon: Sliders,
    color: "#f97316",
    pane: "oscillator",
    params: [{ key: "length", label: "Length", min: 2, max: 50, step: 1, default: 14 }],
  },
  {
    id: "Stochastic",
    label: "Stochastic",
    icon: Activity,
    color: "#06b6d4",
    pane: "oscillator",
    params: [
      { key: "kLength", label: "%K Length", min: 2, max: 50, step: 1, default: 14 },
      { key: "dLength", label: "%D Length", min: 1, max: 20, step: 1, default: 3 },
    ],
  },
];

const DEFAULT_PINE = `// Pine Script Indicator Studio
// Supported: ema, sma, rsi, macd, bb, vwap, atr, stoch
// plot(), hline(), crossover(), crossunder()
// Use "// @pane oscillator" to switch pane

ema_fast = ema(close, 12)
ema_slow = ema(close, 26)
plot(ema_fast, title="EMA 12", color=cyan, linewidth=2)
plot(ema_slow, title="EMA 26", color=blue, linewidth=1)

// @pane oscillator
rsi_val = rsi(close, 14)
plot(rsi_val, title="RSI 14", color=green, linewidth=2)
hline(70, color=red, title="Overbought")
hline(30, color=green, title="Oversold")
`;

const LS_SCRIPTS_KEY = "pine_scripts";
const LS_LAST_CODE_KEY = "pine_last_code";
const LS_LAST_NAME_KEY = "pine_last_name";
const MAX_SLOTS = 5;

type SavedScript = { name: string; code: string };

function loadScripts(): SavedScript[] {
  try {
    const raw = localStorage.getItem(LS_SCRIPTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed as SavedScript[];
  } catch {}
  return [];
}

function persistScripts(scripts: SavedScript[]) {
  localStorage.setItem(LS_SCRIPTS_KEY, JSON.stringify(scripts));
}

function loadLastCode(): string {
  try {
    return localStorage.getItem(LS_LAST_CODE_KEY) ?? DEFAULT_PINE;
  } catch {}
  return DEFAULT_PINE;
}

function loadLastName(): string {
  try {
    return localStorage.getItem(LS_LAST_NAME_KEY) ?? "";
  } catch {}
  return "";
}

type Props = {
  candles: OHLCVPoint[];
  onResult: (result: InterpreterResult) => void;
};

export const IndicatorStudio = memo(function IndicatorStudio({ candles, onResult }: Props) {
  const [tab, setTab] = useState<Tab>("picker");
  const [code, setCode] = useState<string>(() => loadLastCode());
  const [enabled, setEnabled] = useState<Set<string>>(new Set());
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [params, setParams] = useState<Record<string, Record<string, number>>>({});
  const [errors, setErrors] = useState<string[]>([]);
  const [runCount, setRunCount] = useState(0);

  const [savedScripts, setSavedScripts] = useState<SavedScript[]>(() => loadScripts());
  const [activeScriptName, setActiveScriptName] = useState<string>(() => loadLastName());
  const [showSaveInput, setShowSaveInput] = useState(false);
  const [saveInputValue, setSaveInputValue] = useState("");
  const saveInputRef = useRef<HTMLInputElement>(null);

  const persistCode = useCallback((c: string, name: string) => {
    try {
      localStorage.setItem(LS_LAST_CODE_KEY, c);
      localStorage.setItem(LS_LAST_NAME_KEY, name);
    } catch {}
  }, []);

  const handleCodeChange = useCallback(
    (val: string) => {
      setCode(val);
      persistCode(val, activeScriptName);
    },
    [activeScriptName, persistCode],
  );

  const getParams = useCallback(
    (id: string): Record<string, number> => {
      const def = INDICATORS.find((d) => d.id === id);
      if (!def) return {};
      const stored = params[id] ?? {};
      const result: Record<string, number> = {};
      for (const p of def.params) {
        result[p.key] = stored[p.key] ?? p.default;
      }
      return result;
    },
    [params],
  );

  const setParam = useCallback((id: string, key: string, value: number) => {
    setParams((prev) => ({
      ...prev,
      [id]: { ...(prev[id] ?? {}), [key]: value },
    }));
  }, []);

  const buildCodeFromPicker = useCallback(
    (enabledSet: Set<string>) => {
      const snippets: string[] = [];
      for (const id of Array.from(enabledSet)) {
        const p = getParams(id);
        snippets.push(buildIndicatorSnippet(id, p));
      }
      return snippets.join("\n\n");
    },
    [getParams],
  );

  const toggleIndicator = useCallback(
    (id: string) => {
      setEnabled((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);

        if (next.size === 0) {
          setCode(DEFAULT_PINE);
          setErrors([]);
          onResult({ plots: [], hlines: [], fills: [], errors: [] });
          setRunCount((c) => c + 1);
          return next;
        }

        const newCode = buildCodeFromPicker(next);
        setCode(newCode);
        if (candles.length > 0) {
          const result = interpretPine(newCode, candles);
          setErrors(result.errors);
          onResult(result);
          setRunCount((c) => c + 1);
        }
        return next;
      });
    },
    [buildCodeFromPicker, candles, onResult],
  );

  const toggleExpand = useCallback((id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const runScript = useCallback(() => {
    if (!candles || candles.length === 0) {
      setErrors(["No candle data available. Select a symbol first."]);
      return;
    }
    const result = interpretPine(code, candles);
    setErrors(result.errors);
    onResult(result);
    setRunCount((c) => c + 1);
  }, [code, candles, onResult]);

  const handleNew = useCallback(() => {
    setEnabled(new Set());
    setCode(DEFAULT_PINE);
    setErrors([]);
    setActiveScriptName("");
    setShowSaveInput(false);
    setSaveInputValue("");
    onResult({ plots: [], hlines: [], fills: [], errors: [] });
    setRunCount((c) => c + 1);
    persistCode(DEFAULT_PINE, "");
  }, [onResult, persistCode]);

  const clearAll = useCallback(() => {
    setEnabled(new Set());
    setCode(DEFAULT_PINE);
    setErrors([]);
    onResult({ plots: [], hlines: [], fills: [], errors: [] });
    setRunCount((c) => c + 1);
  }, [onResult]);

  const updateParamAndRun = useCallback(
    (id: string, key: string, value: number) => {
      setParam(id, key, value);
      if (enabled.has(id) && candles.length > 0) {
        const updatedParams = { ...getParams(id), [key]: value };
        const enabledCopy = new Set(enabled);
        const snippets: string[] = [];
        for (const eid of Array.from(enabledCopy)) {
          const p = eid === id ? updatedParams : getParams(eid);
          snippets.push(buildIndicatorSnippet(eid, p));
        }
        const newCode = snippets.join("\n\n");
        setCode(newCode);
        const result = interpretPine(newCode, candles);
        setErrors(result.errors);
        onResult(result);
        setRunCount((c) => c + 1);
      }
    },
    [enabled, candles, getParams, setParam, onResult],
  );

  const handleSelectScript = useCallback(
    (name: string) => {
      if (!name) return;
      const found = savedScripts.find((s) => s.name === name);
      if (!found) return;
      setCode(found.code);
      setActiveScriptName(found.name);
      setErrors([]);
      setShowSaveInput(false);
      persistCode(found.code, found.name);
    },
    [savedScripts, persistCode],
  );

  const handleSaveClick = useCallback(() => {
    if (activeScriptName) {
      const updated = savedScripts.map((s) =>
        s.name === activeScriptName ? { name: s.name, code } : s,
      );
      setSavedScripts(updated);
      persistScripts(updated);
      setShowSaveInput(false);
    } else {
      setShowSaveInput(true);
      setSaveInputValue("");
      setTimeout(() => saveInputRef.current?.focus(), 0);
    }
  }, [activeScriptName, savedScripts, code]);

  const handleSaveConfirm = useCallback(() => {
    const trimmed = saveInputValue.trim();
    if (!trimmed) return;
    const existing = savedScripts.find((s) => s.name === trimmed);
    let updated: SavedScript[];
    if (existing) {
      updated = savedScripts.map((s) => (s.name === trimmed ? { name: trimmed, code } : s));
    } else {
      const newEntry: SavedScript = { name: trimmed, code };
      updated = savedScripts.length >= MAX_SLOTS
        ? [...savedScripts.slice(1), newEntry]
        : [...savedScripts, newEntry];
    }
    setSavedScripts(updated);
    persistScripts(updated);
    setActiveScriptName(trimmed);
    persistCode(code, trimmed);
    setShowSaveInput(false);
    setSaveInputValue("");
  }, [saveInputValue, savedScripts, code, persistCode]);

  const handleDeleteScript = useCallback(
    (name: string) => {
      const updated = savedScripts.filter((s) => s.name !== name);
      setSavedScripts(updated);
      persistScripts(updated);
      if (activeScriptName === name) {
        setActiveScriptName("");
        persistCode(code, "");
      }
    },
    [savedScripts, activeScriptName, code, persistCode],
  );

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-700/60 bg-[#0a1525]/90 shadow-[0_20px_50px_rgba(0,0,0,0.5)] backdrop-blur">
      <div className="flex items-center justify-between border-b border-slate-700/50 bg-[#060e1b]/70 px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="rounded-lg border border-violet-400/30 bg-violet-400/10 p-1.5 text-violet-300">
            <Sliders className="h-4 w-4" />
          </div>
          <span className="text-sm font-semibold text-slate-100">Indicator Studio</span>
          {runCount > 0 && (
            <span className="rounded-full border border-cyan-400/30 bg-cyan-400/10 px-2 py-0.5 text-[10px] text-cyan-300">
              {enabled.size > 0 || tab === "editor" ? "Active" : "Idle"}
            </span>
          )}
        </div>
        <div className="flex gap-1">
          {(["picker", "editor"] as Tab[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                tab === t
                  ? "bg-cyan-400/15 text-cyan-100 border border-cyan-400/35 shadow-[0_0_12px_rgba(0,212,255,0.15)]"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {t === "picker" ? (
                <>
                  <ToggleRight className="h-3.5 w-3.5" />
                  Visual Picker
                </>
              ) : (
                <>
                  <Code2 className="h-3.5 w-3.5" />
                  Pine Editor
                </>
              )}
            </button>
          ))}
        </div>
      </div>

      {tab === "picker" && (
        <div className="p-4">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-xs text-slate-400">Toggle indicators · adjust parameters</p>
            {enabled.size > 0 && (
              <button
                type="button"
                onClick={clearAll}
                className="flex items-center gap-1 text-[10px] text-slate-500 transition hover:text-rose-400"
              >
                <X className="h-3 w-3" />
                Clear all
              </button>
            )}
          </div>
          <div className="space-y-2">
            {INDICATORS.map((ind) => {
              const Icon = ind.icon;
              const isEnabled = enabled.has(ind.id);
              const isExpanded = expanded.has(ind.id);
              const indParams = getParams(ind.id);
              return (
                <div
                  key={ind.id}
                  className={`rounded-xl border transition ${
                    isEnabled
                      ? "border-cyan-400/35 bg-cyan-400/5 shadow-[0_0_14px_rgba(0,212,255,0.08)]"
                      : "border-slate-700/50 bg-slate-800/30"
                  }`}
                >
                  <div className="flex items-center gap-3 px-3 py-2.5">
                    <div
                      className="rounded-lg p-1.5"
                      style={{ backgroundColor: `${ind.color}18`, border: `1px solid ${ind.color}30` }}
                    >
                      <Icon className="h-3.5 w-3.5" style={{ color: ind.color }} />
                    </div>
                    <span className="flex-1 text-xs font-medium text-slate-200">{ind.label}</span>
                    <span
                      className={`rounded-full border px-1.5 py-0.5 text-[9px] uppercase tracking-wider ${
                        ind.pane === "price"
                          ? "border-blue-500/30 text-blue-400"
                          : "border-purple-500/30 text-purple-400"
                      }`}
                    >
                      {ind.pane}
                    </span>
                    {ind.params.length > 0 && (
                      <button
                        type="button"
                        onClick={() => toggleExpand(ind.id)}
                        className="p-0.5 text-slate-500 transition hover:text-slate-300"
                      >
                        {isExpanded ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => toggleIndicator(ind.id)}
                      className="transition"
                    >
                      {isEnabled ? (
                        <ToggleRight className="h-5 w-5 text-cyan-400" />
                      ) : (
                        <ToggleLeft className="h-5 w-5 text-slate-600" />
                      )}
                    </button>
                  </div>

                  {isExpanded && ind.params.length > 0 && (
                    <div className="border-t border-slate-700/40 px-3 pb-3 pt-2 space-y-3">
                      {ind.params.map((p) => (
                        <div key={p.key}>
                          <div className="mb-1.5 flex items-center justify-between">
                            <span className="text-[10px] uppercase tracking-wider text-slate-500">
                              {p.label}
                            </span>
                            <span className="font-mono text-xs text-cyan-200">
                              {indParams[p.key] ?? p.default}
                            </span>
                          </div>
                          <Slider
                            min={p.min}
                            max={p.max}
                            step={p.step}
                            value={[indParams[p.key] ?? p.default]}
                            onValueChange={([v]) => updateParamAndRun(ind.id, p.key, v)}
                            className="w-full"
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === "editor" && (
        <div className="p-4">
          <div className="mb-3 flex items-center gap-2">
            <div className="relative flex-1">
              <select
                value={activeScriptName}
                onChange={(e) => handleSelectScript(e.target.value)}
                className="w-full appearance-none rounded-lg border border-slate-700/60 bg-slate-800/60 px-3 py-1.5 pr-8 text-xs text-slate-200 focus:outline-none focus:border-cyan-400/50 focus:ring-1 focus:ring-cyan-400/20 cursor-pointer"
              >
                <option value="">— select a saved script —</option>
                {savedScripts.map((s) => (
                  <option key={s.name} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            </div>

            {activeScriptName && (
              <button
                type="button"
                title={`Delete "${activeScriptName}"`}
                onClick={() => handleDeleteScript(activeScriptName)}
                className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-1.5 text-rose-400 transition hover:bg-rose-500/20"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}

            <button
              type="button"
              onClick={handleNew}
              title="New script"
              className="flex items-center gap-1.5 rounded-lg border border-slate-700/60 bg-slate-800/40 px-3 py-1.5 text-xs text-slate-300 transition hover:text-slate-100 hover:border-slate-600"
            >
              <FilePlus className="h-3.5 w-3.5" />
              New
            </button>

            <button
              type="button"
              onClick={handleSaveClick}
              title={activeScriptName ? `Update "${activeScriptName}"` : "Save script"}
              className="flex items-center gap-1.5 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-300 transition hover:bg-emerald-500/20 hover:shadow-[0_0_10px_rgba(16,185,129,0.2)]"
            >
              <Save className="h-3.5 w-3.5" />
              {activeScriptName ? "Update" : "Save"}
            </button>
          </div>

          {showSaveInput && (
            <div className="mb-3 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/8 px-3 py-2">
              <input
                ref={saveInputRef}
                type="text"
                value={saveInputValue}
                onChange={(e) => setSaveInputValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSaveConfirm();
                  if (e.key === "Escape") { setShowSaveInput(false); setSaveInputValue(""); }
                }}
                placeholder="Script name…"
                maxLength={40}
                className="flex-1 bg-transparent text-xs text-slate-100 placeholder-slate-500 focus:outline-none"
              />
              <span className="text-[10px] text-slate-600">{savedScripts.length}/{MAX_SLOTS} slots</span>
              <button
                type="button"
                onClick={handleSaveConfirm}
                disabled={!saveInputValue.trim()}
                className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-300 transition hover:bg-emerald-500/25 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => { setShowSaveInput(false); setSaveInputValue(""); }}
                className="text-slate-500 transition hover:text-slate-300"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {activeScriptName && (
            <div className="mb-2 flex items-center gap-1.5">
              <span className="text-[10px] text-slate-500">Editing:</span>
              <span className="rounded-full border border-violet-500/30 bg-violet-500/10 px-2 py-0.5 text-[10px] text-violet-300">
                {activeScriptName}
              </span>
            </div>
          )}

          <div className="overflow-hidden rounded-xl border border-slate-700/50">
            <CodeMirror
              value={code}
              height="280px"
              theme={oneDark}
              extensions={[javascript()]}
              onChange={handleCodeChange}
              className="text-xs"
              basicSetup={{
                lineNumbers: true,
                highlightActiveLine: true,
                highlightSelectionMatches: true,
                autocompletion: true,
                foldGutter: false,
              }}
            />
          </div>

          <div className="mt-3 flex items-center gap-2">
            <Button
              type="button"
              onClick={runScript}
              className="flex items-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-400/15 px-4 py-2 text-xs font-semibold text-cyan-100 transition hover:bg-cyan-400/25 hover:shadow-[0_0_16px_rgba(0,212,255,0.3)]"
            >
              <Play className="h-3.5 w-3.5" />
              Run Script
            </Button>
            <span className="ml-auto text-[10px] text-slate-600">
              Pine v5 subset · client-side
            </span>
          </div>

          {errors.length > 0 && (
            <div className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/8 p-3">
              <div className="mb-1.5 flex items-center gap-2">
                <AlertCircle className="h-3.5 w-3.5 text-rose-400" />
                <span className="text-xs font-semibold text-rose-300">Script errors</span>
              </div>
              {errors.map((err, i) => (
                <p key={i} className="font-mono text-[10px] text-rose-400/80">
                  {err}
                </p>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
});
