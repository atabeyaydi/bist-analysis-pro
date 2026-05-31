export type CommodityTimeframe = "1D" | "1W" | "1M" | "3M" | "1Y";
export type CommodityLocale = "en" | "tr";

type CommodityRecord = {
  symbol: string;
  name: { en: string; tr: string };
  sector: { en: string; tr: string };
  basePrice: number;
  marketCapBillionTry: number;
  avgVolumeMillion: number;
};

export const commodityTimeframes: CommodityTimeframe[] = ["1D", "1W", "1M", "3M", "1Y"];

export const bistCommodities: CommodityRecord[] = [
  { symbol: "THYAO", name: { en: "Turkish Airlines", tr: "Türk Hava Yolları" }, sector: { en: "Airlines", tr: "Havayolu" }, basePrice: 318, marketCapBillionTry: 438, avgVolumeMillion: 46 },
  { symbol: "GARAN", name: { en: "Garanti BBVA", tr: "Garanti BBVA" }, sector: { en: "Banking", tr: "Bankacılık" }, basePrice: 128, marketCapBillionTry: 538, avgVolumeMillion: 52 },
  { symbol: "AKBNK", name: { en: "Akbank", tr: "Akbank" }, sector: { en: "Banking", tr: "Bankacılık" }, basePrice: 69, marketCapBillionTry: 359, avgVolumeMillion: 61 },
  { symbol: "SISE", name: { en: "Sisecam", tr: "Şişecam" }, sector: { en: "Industrial Glass", tr: "Endüstriyel Cam" }, basePrice: 50, marketCapBillionTry: 154, avgVolumeMillion: 39 },
  { symbol: "EREGL", name: { en: "Eregli Demir Celik", tr: "Ereğli Demir Çelik" }, sector: { en: "Steel", tr: "Çelik" }, basePrice: 62, marketCapBillionTry: 217, avgVolumeMillion: 42 },
  { symbol: "TUPRS", name: { en: "Tupras", tr: "Tüpraş" }, sector: { en: "Energy Refining", tr: "Enerji Rafineri" }, basePrice: 178, marketCapBillionTry: 342, avgVolumeMillion: 27 },
  { symbol: "SAHOL", name: { en: "Sabanci Holding", tr: "Sabancı Holding" }, sector: { en: "Conglomerate", tr: "Holding" }, basePrice: 94, marketCapBillionTry: 192, avgVolumeMillion: 24 },
  { symbol: "KCHOL", name: { en: "Koc Holding", tr: "Koç Holding" }, sector: { en: "Conglomerate", tr: "Holding" }, basePrice: 211, marketCapBillionTry: 534, avgVolumeMillion: 21 },
  { symbol: "BIMAS", name: { en: "BIM Birlesik Magazalar", tr: "BİM" }, sector: { en: "Retail", tr: "Perakende" }, basePrice: 566, marketCapBillionTry: 344, avgVolumeMillion: 7 },
  { symbol: "ASELS", name: { en: "Aselsan", tr: "Aselsan" }, sector: { en: "Defense", tr: "Savunma" }, basePrice: 96, marketCapBillionTry: 438, avgVolumeMillion: 36 },
  { symbol: "TOASO", name: { en: "Tofas", tr: "Tofaş" }, sector: { en: "Automotive", tr: "Otomotiv" }, basePrice: 242, marketCapBillionTry: 121, avgVolumeMillion: 9 },
  { symbol: "FROTO", name: { en: "Ford Otosan", tr: "Ford Otosan" }, sector: { en: "Automotive", tr: "Otomotiv" }, basePrice: 1085, marketCapBillionTry: 380, avgVolumeMillion: 4 },
  { symbol: "PETKM", name: { en: "Petkim", tr: "Petkim" }, sector: { en: "Petrochemicals", tr: "Petrokimya" }, basePrice: 27, marketCapBillionTry: 69, avgVolumeMillion: 34 },
  { symbol: "TCELL", name: { en: "Turkcell", tr: "Turkcell" }, sector: { en: "Telecom", tr: "Telekom" }, basePrice: 122, marketCapBillionTry: 268, avgVolumeMillion: 25 },
  { symbol: "ARCLK", name: { en: "Arcelik", tr: "Arçelik" }, sector: { en: "Consumer Durables", tr: "Dayanıklı Tüketim" }, basePrice: 168, marketCapBillionTry: 113, avgVolumeMillion: 8 },
  { symbol: "VESTL", name: { en: "Vestel", tr: "Vestel" }, sector: { en: "Electronics", tr: "Elektronik" }, basePrice: 84, marketCapBillionTry: 28, avgVolumeMillion: 16 },
  { symbol: "DOHOL", name: { en: "Dogan Holding", tr: "Doğan Holding" }, sector: { en: "Conglomerate", tr: "Holding" }, basePrice: 17, marketCapBillionTry: 43, avgVolumeMillion: 46 },
  { symbol: "HALKB", name: { en: "Halkbank", tr: "Halkbank" }, sector: { en: "Banking", tr: "Bankacılık" }, basePrice: 23, marketCapBillionTry: 165, avgVolumeMillion: 49 },
  { symbol: "ISCTR", name: { en: "Isbank C", tr: "İş Bankası C" }, sector: { en: "Banking", tr: "Bankacılık" }, basePrice: 21, marketCapBillionTry: 525, avgVolumeMillion: 73 },
  { symbol: "VAKBN", name: { en: "Vakifbank", tr: "Vakıfbank" }, sector: { en: "Banking", tr: "Bankacılık" }, basePrice: 27, marketCapBillionTry: 262, avgVolumeMillion: 54 },
  { symbol: "KOZAL", name: { en: "Koza Altin", tr: "Koza Altın" }, sector: { en: "Gold Mining", tr: "Altın Madenciliği" }, basePrice: 33, marketCapBillionTry: 106, avgVolumeMillion: 17 },
  { symbol: "KOZAA", name: { en: "Koza Anadolu", tr: "Koza Anadolu" }, sector: { en: "Mining", tr: "Madencilik" }, basePrice: 74, marketCapBillionTry: 29, avgVolumeMillion: 13 },
  { symbol: "SASA", name: { en: "Sasa Polyester", tr: "Sasa Polyester" }, sector: { en: "Chemicals", tr: "Kimya" }, basePrice: 4.5, marketCapBillionTry: 195, avgVolumeMillion: 186 },
  { symbol: "ENKAI", name: { en: "Enka Insaat", tr: "Enka İnşaat" }, sector: { en: "Construction", tr: "İnşaat" }, basePrice: 56, marketCapBillionTry: 336, avgVolumeMillion: 18 },
  { symbol: "EKGYO", name: { en: "Emlak Konut", tr: "Emlak Konut" }, sector: { en: "REIT", tr: "GYO" }, basePrice: 13.4, marketCapBillionTry: 51, avgVolumeMillion: 60 },
  { symbol: "PGSUS", name: { en: "Pegasus", tr: "Pegasus" }, sector: { en: "Airlines", tr: "Havayolu" }, basePrice: 258, marketCapBillionTry: 132, avgVolumeMillion: 10 },
  { symbol: "TAVHL", name: { en: "TAV Airports", tr: "TAV Havalimanları" }, sector: { en: "Transportation", tr: "Ulaştırma" }, basePrice: 293, marketCapBillionTry: 106, avgVolumeMillion: 6 },
  { symbol: "TTKOM", name: { en: "Turk Telekom", tr: "Türk Telekom" }, sector: { en: "Telecom", tr: "Telekom" }, basePrice: 52, marketCapBillionTry: 182, avgVolumeMillion: 20 },
  { symbol: "MGROS", name: { en: "Migros", tr: "Migros" }, sector: { en: "Retail", tr: "Perakende" }, basePrice: 734, marketCapBillionTry: 133, avgVolumeMillion: 3 },
  { symbol: "SOKM", name: { en: "Sok Marketler", tr: "Şok Marketler" }, sector: { en: "Retail", tr: "Perakende" }, basePrice: 46, marketCapBillionTry: 27, avgVolumeMillion: 11 },
  { symbol: "AEFES", name: { en: "Anadolu Efes", tr: "Anadolu Efes" }, sector: { en: "Beverage", tr: "İçecek" }, basePrice: 168, marketCapBillionTry: 99, avgVolumeMillion: 4 },
  { symbol: "ULKER", name: { en: "Ulker Biskuvi", tr: "Ülker" }, sector: { en: "Food", tr: "Gıda" }, basePrice: 156, marketCapBillionTry: 58, avgVolumeMillion: 6 },
  { symbol: "CCOLA", name: { en: "Coca-Cola Icecek", tr: "Coca-Cola İçecek" }, sector: { en: "Beverage", tr: "İçecek" }, basePrice: 63, marketCapBillionTry: 176, avgVolumeMillion: 5 },
  { symbol: "GUBRF", name: { en: "Gubre Fabrikalari", tr: "Gübretaş" }, sector: { en: "Fertilizer", tr: "Gübre" }, basePrice: 240, marketCapBillionTry: 80, avgVolumeMillion: 9 },
  { symbol: "KRDMD", name: { en: "Kardemir D", tr: "Kardemir D" }, sector: { en: "Steel", tr: "Çelik" }, basePrice: 30, marketCapBillionTry: 24, avgVolumeMillion: 25 },
  { symbol: "ISDMR", name: { en: "Isdemir", tr: "İsdemir" }, sector: { en: "Steel", tr: "Çelik" }, basePrice: 47, marketCapBillionTry: 164, avgVolumeMillion: 9 },
  { symbol: "CIMSA", name: { en: "Cimsa", tr: "Çimsa" }, sector: { en: "Cement", tr: "Çimento" }, basePrice: 56, marketCapBillionTry: 52, avgVolumeMillion: 8 },
].sort((a, b) => a.symbol.localeCompare(b.symbol));

export type CommodityChartPoint = {
  label: string;
  close: number;
  volume: number;
  ma20: number;
  ma50: number;
  rsi: number;
};

export type CommoditySummary = {
  price: number;
  changePct: number;
  volume: number;
  marketCapBillionTry: number;
  ma20: number;
  ma50: number;
  rsi: number;
};

const timeframeConfig: Record<CommodityTimeframe, { points: number; drift: number; scale: number }> = {
  "1D": { points: 24, drift: 0.3, scale: 1 },
  "1W": { points: 7, drift: 0.6, scale: 5 },
  "1M": { points: 22, drift: 1.2, scale: 22 },
  "3M": { points: 66, drift: 1.7, scale: 66 },
  "1Y": { points: 52, drift: 2.4, scale: 252 },
};

const round = (value: number, digits = 2) => Number(value.toFixed(digits));

const symbolSeed = (symbol: string) => symbol.split("").reduce((sum, char, index) => sum + char.charCodeAt(0) * (index + 3), 0);

export function getCommodityBySymbol(symbol: string) {
  return bistCommodities.find((item) => item.symbol === symbol) ?? bistCommodities[0];
}

function movingAverage(values: number[], index: number, window: number) {
  const from = Math.max(0, index - window + 1);
  const segment = values.slice(from, index + 1);
  const avg = segment.reduce((sum, value) => sum + value, 0) / segment.length;
  return round(avg, 2);
}

function rsi(values: number[], index: number, window = 14) {
  if (index === 0) return 50;
  const from = Math.max(1, index - window + 1);
  let gain = 0;
  let loss = 0;
  for (let i = from; i <= index; i += 1) {
    const delta = values[i] - values[i - 1];
    if (delta >= 0) gain += delta;
    else loss += Math.abs(delta);
  }
  if (loss === 0) return 100;
  const strength = gain / loss;
  return round(100 - 100 / (1 + strength), 2);
}

function buildPointLabel(index: number, timeframe: CommodityTimeframe) {
  if (timeframe === "1D") return `${String(index + 1).padStart(2, "0")}:00`;
  if (timeframe === "1W") return `D${index + 1}`;
  if (timeframe === "1M") return `W${Math.floor(index / 5) + 1}-D${(index % 5) + 1}`;
  return `W${index + 1}`;
}

export function buildCommoditySeries(symbol: string, timeframe: CommodityTimeframe): CommodityChartPoint[] {
  const selected = getCommodityBySymbol(symbol);
  const config = timeframeConfig[timeframe];
  const seed = symbolSeed(selected.symbol);
  const points: CommodityChartPoint[] = [];
  const closes: number[] = [];

  for (let index = 0; index < config.points; index += 1) {
    const trend = (index / Math.max(1, config.points - 1) - 0.5) * selected.basePrice * 0.1 * config.drift;
    const wave = Math.sin((index + seed) / 3.2) * selected.basePrice * 0.015;
    const micro = Math.cos((index + seed) / 4.9) * selected.basePrice * 0.01;
    const close = round(Math.max(1, selected.basePrice + trend + wave + micro), selected.basePrice < 10 ? 3 : 2);
    closes.push(close);

    const volume = Math.round(
      selected.avgVolumeMillion *
        1_000_000 *
        (1 + 0.3 * Math.sin((index + seed) / 4.1) + 0.16 * Math.cos((index + seed) / 5.7)),
    );

    points.push({
      label: buildPointLabel(index, timeframe),
      close,
      volume: Math.max(volume, 1),
      ma20: movingAverage(closes, index, 20),
      ma50: movingAverage(closes, index, 50),
      rsi: rsi(closes, index),
    });
  }

  return points;
}

export function buildCommoditySummary(symbol: string, timeframe: CommodityTimeframe, points: CommodityChartPoint[]): CommoditySummary {
  const selected = getCommodityBySymbol(symbol);
  const latest = points[points.length - 1];
  const previous = points[Math.max(0, points.length - 2)] ?? latest;
  const changePct = previous.close === 0 ? 0 : round(((latest.close - previous.close) / previous.close) * 100, 2);
  const timeframeScale = timeframeConfig[timeframe].scale;
  return {
    price: latest.close,
    changePct,
    volume: Math.round(latest.volume * Math.max(1, timeframeScale / 24)),
    marketCapBillionTry: selected.marketCapBillionTry,
    ma20: latest.ma20,
    ma50: latest.ma50,
    rsi: latest.rsi,
  };
}

export function buildLiveChartSeries(
  points: Array<{ date: string; close: number; volume: number }>,
): CommodityChartPoint[] {
  const closes = points.map(p => p.close);
  return points.map((p, index) => ({
    label: p.date.slice(5),
    close: p.close,
    volume: p.volume,
    ma20: movingAverage(closes, index, 20),
    ma50: movingAverage(closes, index, 50),
    rsi: rsi(closes, index),
  }));
}

export function buildCommodityNarrative(symbol: string, locale: CommodityLocale) {
  const selected = getCommodityBySymbol(symbol);
  const isBank = selected.sector.en === "Banking";
  const isExport = ["Airlines", "Automotive", "Steel"].includes(selected.sector.en);

  if (locale === "tr") {
    return {
      pestel: `${selected.symbol} (${selected.sector.tr}) için PESTEL odak noktası; faiz-politika yönü, kur oynaklığı ve sektör düzenlemelerinin çarpanlara etkisidir.`,
      swot: isBank
        ? "SWOT yorumu: faiz marjı ve aktif kalitesi güçlü taraf olurken, düzenleyici adımlar ve fonlama maliyeti temel risk alanıdır."
        : isExport
          ? "SWOT yorumu: ihracat ve döviz gelirleri fırsat yaratırken, enerji maliyetleri ve küresel talep döngüsü başlıca tehditlerdir."
          : "SWOT yorumu: iç talep dayanıklılığı ve operasyonel ölçek avantaj sağlarken, maliyet enflasyonu ve rekabet yoğunluğu aşağı yönlü risktir.",
    };
  }

  return {
    pestel: `PESTEL focus for ${selected.symbol} (${selected.sector.en}) centers on rates-policy trajectory, FX volatility, and sector regulation impact on valuation multiples.`,
    swot: isBank
      ? "SWOT read: margin resilience and asset quality are key strengths, while regulatory interventions and funding costs remain core threats."
      : isExport
        ? "SWOT read: export mix and FX-linked revenue provide opportunity, while energy costs and global demand cycles are primary threats."
        : "SWOT read: domestic demand depth and scale are strengths, while cost inflation and competitive pricing pressure are the main risks.",
  };
}
