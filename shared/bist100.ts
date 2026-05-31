export type Bist100Locale = "en" | "tr";

export type Bist100Stock = {
  symbol: string;
  yahooTicker: string;
  name: { en: string; tr: string };
  sector: { en: string; tr: string };
  marketCapBillionTry: number;
  avgVolumeMillion: number;
};

export const BIST100_STOCKS: Bist100Stock[] = [
  { symbol: "THYAO", yahooTicker: "THYAO.IS", name: { en: "Turkish Airlines", tr: "Türk Hava Yolları" }, sector: { en: "Airlines", tr: "Havayolu" }, marketCapBillionTry: 438, avgVolumeMillion: 46 },
  { symbol: "GARAN", yahooTicker: "GARAN.IS", name: { en: "Garanti BBVA", tr: "Garanti BBVA" }, sector: { en: "Banking", tr: "Bankacılık" }, marketCapBillionTry: 538, avgVolumeMillion: 52 },
  { symbol: "AKBNK", yahooTicker: "AKBNK.IS", name: { en: "Akbank", tr: "Akbank" }, sector: { en: "Banking", tr: "Bankacılık" }, marketCapBillionTry: 359, avgVolumeMillion: 61 },
  { symbol: "SISE",  yahooTicker: "SISE.IS",  name: { en: "Sisecam", tr: "Şişecam" }, sector: { en: "Industrial Glass", tr: "Endüstriyel Cam" }, marketCapBillionTry: 154, avgVolumeMillion: 39 },
  { symbol: "EREGL", yahooTicker: "EREGL.IS", name: { en: "Eregli Demir Celik", tr: "Ereğli Demir Çelik" }, sector: { en: "Steel", tr: "Çelik" }, marketCapBillionTry: 217, avgVolumeMillion: 42 },
  { symbol: "TUPRS", yahooTicker: "TUPRS.IS", name: { en: "Tupras", tr: "Tüpraş" }, sector: { en: "Energy Refining", tr: "Enerji Rafineri" }, marketCapBillionTry: 342, avgVolumeMillion: 27 },
  { symbol: "SAHOL", yahooTicker: "SAHOL.IS", name: { en: "Sabanci Holding", tr: "Sabancı Holding" }, sector: { en: "Conglomerate", tr: "Holding" }, marketCapBillionTry: 192, avgVolumeMillion: 24 },
  { symbol: "KCHOL", yahooTicker: "KCHOL.IS", name: { en: "Koc Holding", tr: "Koç Holding" }, sector: { en: "Conglomerate", tr: "Holding" }, marketCapBillionTry: 534, avgVolumeMillion: 21 },
  { symbol: "BIMAS", yahooTicker: "BIMAS.IS", name: { en: "BIM Birlesik Magazalar", tr: "BİM" }, sector: { en: "Retail", tr: "Perakende" }, marketCapBillionTry: 344, avgVolumeMillion: 7 },
  { symbol: "ASELS", yahooTicker: "ASELS.IS", name: { en: "Aselsan", tr: "Aselsan" }, sector: { en: "Defense", tr: "Savunma" }, marketCapBillionTry: 438, avgVolumeMillion: 36 },
  { symbol: "TOASO", yahooTicker: "TOASO.IS", name: { en: "Tofas", tr: "Tofaş" }, sector: { en: "Automotive", tr: "Otomotiv" }, marketCapBillionTry: 121, avgVolumeMillion: 9 },
  { symbol: "FROTO", yahooTicker: "FROTO.IS", name: { en: "Ford Otosan", tr: "Ford Otosan" }, sector: { en: "Automotive", tr: "Otomotiv" }, marketCapBillionTry: 380, avgVolumeMillion: 4 },
  { symbol: "PETKM", yahooTicker: "PETKM.IS", name: { en: "Petkim", tr: "Petkim" }, sector: { en: "Petrochemicals", tr: "Petrokimya" }, marketCapBillionTry: 69, avgVolumeMillion: 34 },
  { symbol: "TCELL", yahooTicker: "TCELL.IS", name: { en: "Turkcell", tr: "Turkcell" }, sector: { en: "Telecom", tr: "Telekom" }, marketCapBillionTry: 268, avgVolumeMillion: 25 },
  { symbol: "ARCLK", yahooTicker: "ARCLK.IS", name: { en: "Arcelik", tr: "Arçelik" }, sector: { en: "Consumer Durables", tr: "Dayanıklı Tüketim" }, marketCapBillionTry: 113, avgVolumeMillion: 8 },
  { symbol: "VESTL", yahooTicker: "VESTL.IS", name: { en: "Vestel", tr: "Vestel" }, sector: { en: "Electronics", tr: "Elektronik" }, marketCapBillionTry: 28, avgVolumeMillion: 16 },
  { symbol: "DOHOL", yahooTicker: "DOHOL.IS", name: { en: "Dogan Holding", tr: "Doğan Holding" }, sector: { en: "Conglomerate", tr: "Holding" }, marketCapBillionTry: 43, avgVolumeMillion: 46 },
  { symbol: "HALKB", yahooTicker: "HALKB.IS", name: { en: "Halkbank", tr: "Halkbank" }, sector: { en: "Banking", tr: "Bankacılık" }, marketCapBillionTry: 165, avgVolumeMillion: 49 },
  { symbol: "ISCTR", yahooTicker: "ISCTR.IS", name: { en: "Isbank C", tr: "İş Bankası C" }, sector: { en: "Banking", tr: "Bankacılık" }, marketCapBillionTry: 525, avgVolumeMillion: 73 },
  { symbol: "VAKBN", yahooTicker: "VAKBN.IS", name: { en: "Vakifbank", tr: "Vakıfbank" }, sector: { en: "Banking", tr: "Bankacılık" }, marketCapBillionTry: 262, avgVolumeMillion: 54 },
  { symbol: "KOZAL", yahooTicker: "KOZAL.IS", name: { en: "Koza Altin", tr: "Koza Altın" }, sector: { en: "Gold Mining", tr: "Altın Madenciliği" }, marketCapBillionTry: 106, avgVolumeMillion: 17 },
  { symbol: "KOZAA", yahooTicker: "KOZAA.IS", name: { en: "Koza Anadolu", tr: "Koza Anadolu" }, sector: { en: "Mining", tr: "Madencilik" }, marketCapBillionTry: 29, avgVolumeMillion: 13 },
  { symbol: "SASA",  yahooTicker: "SASA.IS",  name: { en: "Sasa Polyester", tr: "Sasa Polyester" }, sector: { en: "Chemicals", tr: "Kimya" }, marketCapBillionTry: 195, avgVolumeMillion: 186 },
  { symbol: "ENKAI", yahooTicker: "ENKAI.IS", name: { en: "Enka Insaat", tr: "Enka İnşaat" }, sector: { en: "Construction", tr: "İnşaat" }, marketCapBillionTry: 336, avgVolumeMillion: 18 },
  { symbol: "EKGYO", yahooTicker: "EKGYO.IS", name: { en: "Emlak Konut", tr: "Emlak Konut" }, sector: { en: "REIT", tr: "GYO" }, marketCapBillionTry: 51, avgVolumeMillion: 60 },
  { symbol: "PGSUS", yahooTicker: "PGSUS.IS", name: { en: "Pegasus", tr: "Pegasus" }, sector: { en: "Airlines", tr: "Havayolu" }, marketCapBillionTry: 132, avgVolumeMillion: 10 },
  { symbol: "TAVHL", yahooTicker: "TAVHL.IS", name: { en: "TAV Airports", tr: "TAV Havalimanları" }, sector: { en: "Transportation", tr: "Ulaştırma" }, marketCapBillionTry: 106, avgVolumeMillion: 6 },
  { symbol: "TTKOM", yahooTicker: "TTKOM.IS", name: { en: "Turk Telekom", tr: "Türk Telekom" }, sector: { en: "Telecom", tr: "Telekom" }, marketCapBillionTry: 182, avgVolumeMillion: 20 },
  { symbol: "MGROS", yahooTicker: "MGROS.IS", name: { en: "Migros", tr: "Migros" }, sector: { en: "Retail", tr: "Perakende" }, marketCapBillionTry: 133, avgVolumeMillion: 3 },
  { symbol: "SOKM",  yahooTicker: "SOKM.IS",  name: { en: "Sok Marketler", tr: "Şok Marketler" }, sector: { en: "Retail", tr: "Perakende" }, marketCapBillionTry: 27, avgVolumeMillion: 11 },
  { symbol: "AEFES", yahooTicker: "AEFES.IS", name: { en: "Anadolu Efes", tr: "Anadolu Efes" }, sector: { en: "Beverage", tr: "İçecek" }, marketCapBillionTry: 99, avgVolumeMillion: 4 },
  { symbol: "ULKER", yahooTicker: "ULKER.IS", name: { en: "Ulker Biskuvi", tr: "Ülker" }, sector: { en: "Food", tr: "Gıda" }, marketCapBillionTry: 58, avgVolumeMillion: 6 },
  { symbol: "CCOLA", yahooTicker: "CCOLA.IS", name: { en: "Coca-Cola Icecek", tr: "Coca-Cola İçecek" }, sector: { en: "Beverage", tr: "İçecek" }, marketCapBillionTry: 176, avgVolumeMillion: 5 },
  { symbol: "GUBRF", yahooTicker: "GUBRF.IS", name: { en: "Gubre Fabrikalari", tr: "Gübretaş" }, sector: { en: "Fertilizer", tr: "Gübre" }, marketCapBillionTry: 80, avgVolumeMillion: 9 },
  { symbol: "KRDMD", yahooTicker: "KRDMD.IS", name: { en: "Kardemir D", tr: "Kardemir D" }, sector: { en: "Steel", tr: "Çelik" }, marketCapBillionTry: 24, avgVolumeMillion: 25 },
  { symbol: "ISDMR", yahooTicker: "ISDMR.IS", name: { en: "Isdemir", tr: "İsdemir" }, sector: { en: "Steel", tr: "Çelik" }, marketCapBillionTry: 164, avgVolumeMillion: 9 },
  { symbol: "CIMSA", yahooTicker: "CIMSA.IS", name: { en: "Cimsa", tr: "Çimsa" }, sector: { en: "Cement", tr: "Çimento" }, marketCapBillionTry: 52, avgVolumeMillion: 8 },
].sort((a, b) => a.symbol.localeCompare(b.symbol));

export const BIST100_INDEX_TICKER = "XU100.IS";

export const BIST100_SYMBOLS = BIST100_STOCKS.map(s => s.symbol);

export function getStockBySymbol(symbol: string): Bist100Stock | undefined {
  return BIST100_STOCKS.find(s => s.symbol === symbol);
}
