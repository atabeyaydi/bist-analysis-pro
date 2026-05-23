import { navLabels, type Locale } from "@/lib/bistContent";

export function Header({
  locale,
  setLocale,
  copy,
}: {
  locale: Locale;
  setLocale: (updater: (current: Locale) => Locale) => void;
  copy: any;
}) {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/75 backdrop-blur-xl">
      <div className="container flex flex-col gap-4 py-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-amber-200/70">
            BIST Analysis Pro
          </p>
          <p className="mt-1 text-sm text-slate-300">
            Borsa Istanbul market intelligence
          </p>
        </div>

        <nav className="flex flex-wrap items-center justify-end gap-2 lg:gap-4">
          {navLabels.en.map(label => (
            <a
              key={label}
              href={`#${label.toLowerCase().replace(/ /g, "-")}`}
              className="rounded-full border border-amber-200/10 bg-slate-900/85 px-3 py-2 text-sm font-medium text-slate-200 no-underline shadow-[0_10px_30px_rgba(0,0,0,0.25)] transition hover:border-amber-300/25 hover:bg-amber-300/10 hover:text-amber-100"
              style={{ textDecoration: "none", color: "#e2e8f0" }}
            >
              {label}
            </a>
          ))}
        </nav>

        <button
          type="button"
          className="rounded-full border border-amber-300/40 bg-slate-900/92 px-4 py-2 text-sm font-semibold tracking-wide text-amber-100 shadow-[0_12px_30px_rgba(0,0,0,0.28)] transition hover:bg-amber-300/20 hover:text-white"
          style={{ color: "#fde68a" }}
          onClick={() => setLocale(current => (current === "en" ? "tr" : "en"))}
        >
          {copy.languageToggle}
        </button>
      </div>
    </header>
  );
}
