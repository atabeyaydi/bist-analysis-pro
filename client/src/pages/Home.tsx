import { useHomeData } from "@/hooks/home/useHomeData";
import { Header } from "@/components/home/Header";
import { HeroSection } from "@/components/home/HeroSection";
import { PestelSection } from "@/components/home/PestelSection";
import { SwotSection } from "@/components/home/SwotSection";
import { ChartsSection } from "@/components/home/ChartsSection";
import { ForecastSection } from "@/components/home/ForecastSection";
import { KeyTakeawaysSection } from "@/components/home/KeyTakeawaysSection";

export default function Home() {
  const {
    locale,
    setLocale,
    selectedHorizon,
    setSelectedHorizon,
    copy,
    forecastPanels,
    forecastSummary,
    localizedSectorData,
    localizedPestel,
    localizedRecommendations,
    selectedPanel,
    projectedMovePct,
    projectedIndexLevel,
    indicatorPanels,
  } = useHomeData();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(circle_at_top,_rgba(245,197,111,0.16),_transparent_30%),linear-gradient(180deg,_#09090b_0%,_#101217_45%,_#09090b_100%)]" />
      <div className="fixed inset-0 -z-10 opacity-[0.08] [background-image:linear-gradient(rgba(255,255,255,0.14)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.14)_1px,transparent_1px)] [background-size:72px_72px]" />

      <Header locale={locale} setLocale={setLocale} copy={copy} />

      <main className="container pb-20">
        <HeroSection locale={locale} copy={copy} />

        <div className="border-t border-white/5" />

        <PestelSection localizedPestel={localizedPestel} copy={copy} />

        <div className="border-t border-white/5" />

        <SwotSection locale={locale} copy={copy} />

        <div className="border-t border-white/5" />

        <ChartsSection
          localizedSectorData={localizedSectorData}
          locale={locale}
          copy={copy}
        />

        <div className="border-t border-white/5" />

        <ForecastSection
          locale={locale}
          copy={copy}
          selectedHorizon={selectedHorizon}
          setSelectedHorizon={setSelectedHorizon}
          selectedPanel={selectedPanel}
          projectedMovePct={projectedMovePct}
          projectedIndexLevel={projectedIndexLevel}
          indicatorPanels={indicatorPanels}
          forecastPanels={forecastPanels}
        />

        <KeyTakeawaysSection
          locale={locale}
          copy={copy}
          forecastSummary={forecastSummary}
          localizedRecommendations={localizedRecommendations}
        />
      </main>
    </div>
  );
}
