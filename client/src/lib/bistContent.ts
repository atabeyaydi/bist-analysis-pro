export type Locale = "en" | "tr";

export const navLabels = {
  en: ["Overview", "PESTEL", "SWOT", "Charts", "Key Takeaways"],
  tr: ["Overview", "PESTEL", "SWOT", "Charts", "Key Takeaways"],
} as const;

export const pageCopy = {
  en: {
    languageToggle: "TR",
    heroEyebrow: "Borsa Istanbul Strategic Intelligence",
    heroTitle:
      "A premium market analysis and forecasting view of the BIST ecosystem.",
    heroBody:
      "This bilingual briefing combines PESTEL analysis, SWOT synthesis, public-market evidence, and a Bloomberg-style simulation environment to support investor communication, education, and strategic planning around Borsa Istanbul.",
    heroFootnote:
      "Forecast outputs are educational simulations built from public historical and indicator-based signals. They are not live brokerage advice.",
    heroSourceLine:
      "Anchored in Borsa Istanbul, SSE Initiative, Yahoo Finance, and CBRT-linked public market signals.",
    overviewTag: "Market overview",
    pestelIntro:
      "PESTEL is the primary framework because Borsa Istanbul is shaped less by one firm-level operating model than by macro policy, investor structure, technology capacity, sustainability mandates, and capital-market regulation.",
    swotIntro:
      "SWOT converts the broader structural context into a strategic snapshot of Borsa Istanbul’s current positioning and forward risk profile.",
    chartsIntro:
      "The evidence layer combines public index history, official exchange structure, and recent ownership signals to make the narrative visually defensible.",
    keyTakeawaysTitle: "Key Takeaways and Strategic Recommendations",
    keyTakeawaysIntro:
      "The strongest strategic reading is that Borsa Istanbul remains a structurally important, domestically supported, high-volatility growth market whose upside depends on credibility, liquidity depth, and institutional confidence.",
    forecastTitle: "Forecasting Simulation Environment",
    forecastIntro:
      "The simulation blends trend, momentum, mean-reversion, and volatility logic across multiple horizons to approximate the type of panelized analytical workflow seen in institutional market terminals.",
    forecastNote:
      "Shorter horizons are noisier and more sensitive to intraday order flow. Longer horizons reflect broader trend and regime conditions.",
    marketStructureTitle: "Public Market Structure Signals",
    marketStructureBody:
      "Domestic investors remain the stabilizing backbone of the BIST ecosystem, while foreign ownership still matters disproportionately for valuation credibility, liquidity perception, and rerating potential.",
    sourceBadge: "Public-source based",
    methodologyBadge: "PESTEL-led analysis",
    simulationBadge: "Educational simulation",
    sections: {
      overview: "Overview",
      pestel: "PESTEL",
      swot: "SWOT",
      charts: "Charts",
      takeaways: "Key Takeaways",
    },
    chartTitles: {
      historical: "BIST 100 Historical Performance",
      sectors: "BIST Sector Profile",
      investors: "Foreign vs Domestic Ownership Context",
      forecast: "Recent Intraday Index Path",
    },
    chartSubtitles: {
      historical: "Monthly close points derived from public XU100.IS history.",
      sectors:
        "Visible leading sectors from the official BIST All Shares distribution, with the remainder consolidated.",
      investors:
        "Non-resident equity share cross-checked through public CBRT-linked market research reporting.",
      forecast:
        "Hourly public index closes used for short-horizon educational signal generation.",
    },
    quadrantLabels: {
      strengths: "Strengths",
      weaknesses: "Weaknesses",
      opportunities: "Opportunities",
      threats: "Threats",
    },
    recommendationAudience: {
      investors: "For investors",
      policymakers: "For policymakers",
      educators: "For educators",
    },
    forecastLabels: {
      panelTitle: "Signal panel",
      confidence: "Confidence",
      action: "Action bias",
      direction: "Direction",
      risk: "Risk level",
      drivers: "Drivers",
      buy_bias: "Buy bias",
      hold_bias: "Hold bias",
      reduce_bias: "Reduce bias",
      bullish: "Bullish",
      neutral: "Neutral",
      bearish: "Bearish",
      low: "Low",
      moderate: "Moderate",
      high: "High",
      horizon: {
        "1h": "1 hour",
        "2h": "2 hours",
        "4h": "4 hours",
        "1d": "1 day",
        "3d": "3 days",
        "5d": "5 days",
        "7d": "7 days",
        "1m": "1 month",
      },
      driversMap: {
        trend_up: "Fast trend is above the slower baseline.",
        trend_down: "Fast trend is below the slower baseline.",
        momentum_positive: "Momentum remains in positive territory.",
        momentum_negative: "Momentum is fading below neutral levels.",
        reversion_support:
          "Price is slightly below mean and may find rebound support.",
        reversion_stretched:
          "Price is stretched above mean and vulnerable to cooling.",
        volatility_high: "Volatility is elevated and reduces conviction.",
        mixed_signals: "Signals are mixed with limited directional agreement.",
      },
    },
  },
  tr: {
    languageToggle: "EN",
    heroEyebrow: "Borsa İstanbul Stratejik Zekâ Katmanı",
    heroTitle:
      "BIST ekosisteminin premium düzeyde piyasa analizi ve öngörü görünümü.",
    heroBody:
      "Bu iki dilli sunum, Borsa İstanbul etrafındaki yatırımcı iletişimi, eğitim ve stratejik planlama ihtiyaçları için PESTEL analizi, SWOT sentezi, kamuya açık piyasa verileri ve Bloomberg tarzı bir simülasyon ortamını bir araya getirir.",
    heroFootnote:
      "Öngörü çıktıları, kamuya açık tarihsel veriler ve göstergelerden üretilen eğitsel simülasyonlardır. Canlı aracı kurum tavsiyesi değildir.",
    heroSourceLine:
      "Borsa İstanbul, SSE Initiative, Yahoo Finance ve CBRT bağlantılı kamuya açık piyasa sinyallerine dayanır.",
    overviewTag: "Piyasa görünümü",
    pestelIntro:
      "Ana çerçeve olarak PESTEL seçilmiştir; çünkü Borsa İstanbul tek bir şirketin iş modeliyle değil, daha çok makro politika, yatırımcı yapısı, teknoloji kapasitesi, sürdürülebilirlik yükümlülükleri ve sermaye piyasası düzenlemeleriyle şekillenmektedir.",
    swotIntro:
      "SWOT matrisi, daha geniş yapısal bağlamı Borsa İstanbul’un mevcut konumlanmasını ve ileriye dönük risk profilini gösteren stratejik bir özete dönüştürür.",
    chartsIntro:
      "Kanıt katmanı, anlatıyı görsel olarak savunulabilir kılmak için kamuya açık endeks geçmişini, resmî piyasa yapısını ve güncel sahiplik sinyallerini bir araya getirir.",
    keyTakeawaysTitle: "Temel Çıkarımlar ve Stratejik Öneriler",
    keyTakeawaysIntro:
      "En güçlü stratejik okuma, Borsa İstanbul’un yapısal olarak önemli, yerli yatırımcı tarafından desteklenen ve yüksek oynaklık taşıyan bir büyüme piyasası olduğu; yukarı yönlü potansiyelinin ise güvenilirlik, likidite derinliği ve kurumsal güvene bağlı bulunduğudur.",
    forecastTitle: "Öngörü Simülasyon Ortamı",
    forecastIntro:
      "Bu simülasyon; kurumsal piyasa terminallerindeki panel mantığına benzer biçimde, çoklu zaman ufuklarında trend, momentum, ortalamaya dönüş ve oynaklık bileşenlerini birleştirir.",
    forecastNote:
      "Kısa vadeli ufuklar daha gürültülüdür ve gün içi emir akışına daha duyarlıdır. Uzun ufuklar daha geniş trend ve rejim koşullarını yansıtır.",
    marketStructureTitle: "Kamuya Açık Piyasa Yapısı Sinyalleri",
    marketStructureBody:
      "Yerli yatırımcılar BIST ekosisteminin istikrar sağlayan omurgasını oluştururken, yabancı yatırımcı payı değerleme güvenilirliği, likidite algısı ve yeniden fiyatlama potansiyeli açısından hâlâ orantısız derecede önemlidir.",
    sourceBadge: "Kamu kaynağı temelli",
    methodologyBadge: "PESTEL odaklı analiz",
    simulationBadge: "Eğitsel simülasyon",
    sections: {
      overview: "Overview",
      pestel: "PESTEL",
      swot: "SWOT",
      charts: "Charts",
      takeaways: "Key Takeaways",
    },
    chartTitles: {
      historical: "BIST 100 Tarihsel Performansı",
      sectors: "BIST Sektör Profili",
      investors: "Yabancı ve Yerli Sahiplik Bağlamı",
      forecast: "Güncel Gün İçi Endeks Patikası",
    },
    chartSubtitles: {
      historical:
        "Kamuya açık XU100.IS geçmişinden türetilen aylık kapanış noktaları.",
      sectors:
        "Resmî BIST Tüm Hisseler dağılımında görünür olan önde gelen sektörler ve konsolide edilen kalan bölüm.",
      investors:
        "Kamuya açık, CBRT bağlantılı piyasa araştırmasıyla çapraz kontrol edilmiş yabancı yatırımcı payı.",
      forecast:
        "Kısa vadeli eğitsel sinyal üretiminde kullanılan saatlik kamuya açık endeks kapanışları.",
    },
    quadrantLabels: {
      strengths: "Güçlü Yönler",
      weaknesses: "Zayıf Yönler",
      opportunities: "Fırsatlar",
      threats: "Tehditler",
    },
    recommendationAudience: {
      investors: "Yatırımcılar için",
      policymakers: "Politika yapıcılar için",
      educators: "Eğitimciler için",
    },
    forecastLabels: {
      panelTitle: "Sinyal paneli",
      confidence: "Güven skoru",
      action: "Aksiyon eğilimi",
      direction: "Yön",
      risk: "Risk seviyesi",
      drivers: "Sürücüler",
      buy_bias: "Alım eğilimi",
      hold_bias: "Bekleme eğilimi",
      reduce_bias: "Azaltma eğilimi",
      bullish: "Yukarı yönlü",
      neutral: "Nötr",
      bearish: "Aşağı yönlü",
      low: "Düşük",
      moderate: "Orta",
      high: "Yüksek",
      horizon: {
        "1h": "1 saat",
        "2h": "2 saat",
        "4h": "4 saat",
        "1d": "1 gün",
        "3d": "3 gün",
        "5d": "5 gün",
        "7d": "7 gün",
        "1m": "1 ay",
      },
      driversMap: {
        trend_up: "Hızlı trend, yavaş temel seviyenin üzerinde seyrediyor.",
        trend_down: "Hızlı trend, yavaş temel seviyenin altında seyrediyor.",
        momentum_positive: "Momentum pozitif bölgede kalıyor.",
        momentum_negative: "Momentum nötr seviyenin altına zayıflıyor.",
        reversion_support:
          "Fiyat ortalamanın bir miktar altında ve tepki desteği bulabilir.",
        reversion_stretched:
          "Fiyat ortalamanın üzerinde gerilmiş durumda ve soğumaya açık.",
        volatility_high: "Oynaklık yüksek ve kanaat gücünü azaltıyor.",
        mixed_signals: "Sinyaller karışık ve yönsel uzlaşı sınırlı.",
      },
    },
  },
} as const;

export const heroKpis = [
  {
    key: "marketCap",
    value: "TRY 19.68T",
    valueTr: "19,68 trilyon TL",
    label: { en: "Total market value", tr: "Toplam piyasa değeri" },
    context: { en: "BIST All Shares", tr: "BIST Tüm Hisseler" },
  },
  {
    key: "bist100",
    value: "14,201",
    valueTr: "14.201",
    label: { en: "BIST 100 level", tr: "BIST 100 seviyesi" },
    context: { en: "Recent public close", tr: "Güncel kamuya açık kapanış" },
  },
  {
    key: "listedCompanies",
    value: "575",
    valueTr: "575",
    label: { en: "Listed companies", tr: "Halka açık şirket sayısı" },
    context: {
      en: "SSE profile cross-check",
      tr: "SSE profili çapraz doğrulaması",
    },
  },
  {
    key: "dailyVolume",
    value: "TRY 184.34B",
    valueTr: "184,34 milyar TL",
    label: { en: "Daily volume", tr: "Günlük işlem hacmi" },
    context: { en: "BIST 100 public page", tr: "BIST 100 kamu sayfası" },
  },
] as const;

export const pestelCards = [
  {
    key: "political",
    color: "from-amber-500/25 to-orange-500/10",
    title: { en: "Political", tr: "Politik" },
    insights: {
      en: [
        "Türkiye’s capital-market narrative remains tightly linked to policy credibility, central-bank autonomy perceptions, and election-cycle sentiment.",
        "Regional geopolitical sensitivity keeps foreign risk premiums elevated even when domestic participation remains resilient.",
        "Government emphasis on deepening capital markets supports IPO activity and strategic use of Borsa Istanbul as a financing platform.",
      ],
      tr: [
        "Türkiye sermaye piyasası anlatısı; politika güvenilirliği, merkez bankası özerkliği algısı ve seçim döngüsü duyarlılığıyla yakından bağlantılıdır.",
        "Bölgesel jeopolitik hassasiyet, yerli katılım güçlü kalsa bile yabancı risk primlerini yüksek tutmaktadır.",
        "Sermaye piyasalarının derinleştirilmesine yönelik kamu vurgusu, halka arz faaliyetlerini ve Borsa İstanbul’un finansman platformu rolünü desteklemektedir.",
      ],
    },
  },
  {
    key: "economic",
    color: "from-yellow-500/20 to-amber-500/10",
    title: { en: "Economic", tr: "Ekonomik" },
    insights: {
      en: [
        "High inflation and currency depreciation continue to push households toward equities as a partial inflation-hedge mechanism.",
        "Domestic liquidity is strong, yet valuation stability still benefits materially from foreign re-engagement and lower macro-risk premia.",
        "The exchange has supported new equity and debt issuance, reinforcing its role in channeling savings into corporate funding.",
      ],
      tr: [
        "Yüksek enflasyon ve kur değer kaybı, hanehalkını kısmi enflasyon korunması amacıyla hisse senetlerine yöneltmeye devam etmektedir.",
        "Yerli likidite güçlüdür; ancak değerleme istikrarı yabancı yatırımcı dönüşü ve daha düşük makro risk primiyle anlamlı ölçüde güçlenmektedir.",
        "Borsa; yeni hisse ve borçlanma aracı ihraçlarını destekleyerek tasarrufların şirket finansmanına aktarılmasında önemli rol oynamaktadır.",
      ],
    },
  },
  {
    key: "social",
    color: "from-amber-400/20 to-rose-500/10",
    title: { en: "Social", tr: "Sosyal" },
    insights: {
      en: [
        "The individual investor base expanded sharply to roughly 6.8 million equity investors with balances by end-2024, deepening retail participation.",
        "Financial literacy remains a strategic priority because a broad retail investor base can support depth but also amplify behavioral volatility.",
        "University outreach, BISTLAB programs, and investor education create long-term ecosystem familiarity among younger market entrants.",
      ],
      tr: [
        "Bireysel yatırımcı tabanı 2024 sonu itibarıyla bakiyeli yaklaşık 6,8 milyon pay yatırımcısına ulaşarak perakende katılımı derinleştirmiştir.",
        "Geniş perakende yatırımcı tabanı derinliği desteklese de davranışsal oynaklığı artırabileceği için finansal okuryazarlık stratejik önemdedir.",
        "Üniversite iş birlikleri, BISTLAB programları ve yatırımcı eğitimi, genç piyasa katılımcıları için uzun vadeli ekosistem aşinalığı oluşturmaktadır.",
      ],
    },
  },
  {
    key: "technological",
    color: "from-yellow-400/20 to-cyan-500/10",
    title: { en: "Technological", tr: "Teknolojik" },
    insights: {
      en: [
        "BISTECH capacity upgrades and strengthened cybersecurity show that infrastructure resilience is now a strategic competitive variable, not merely an operations issue.",
        "Data distribution, risk analytics, and platform modernization improve institutional usability and open the door to richer analytical products.",
        "Technology quality directly affects session continuity, investor trust, and the exchange’s ability to absorb surges in retail order flow.",
      ],
      tr: [
        "BISTECH kapasite artırımları ve güçlendirilen siber güvenlik, altyapı dayanıklılığını operasyonel bir konudan stratejik rekabet değişkenine dönüştürmüştür.",
        "Veri dağıtımı, risk analitiği ve platform modernizasyonu kurumsal kullanım kalitesini artırmakta ve daha zengin analitik ürünlerin önünü açmaktadır.",
        "Teknoloji kalitesi; seans sürekliliğini, yatırımcı güvenini ve perakende emir akışındaki artışları absorbe etme kapasitesini doğrudan etkiler.",
      ],
    },
  },
  {
    key: "environmental",
    color: "from-lime-500/20 to-emerald-500/10",
    title: { en: "Environmental", tr: "Çevresel" },
    insights: {
      en: [
        "Sustainability indices, disclosure guides, and green-debt benchmarks indicate that environmental positioning is increasingly part of exchange competitiveness.",
        "Climate regulation and transition finance could reprice sector leadership over time, especially for exporters and energy-intensive issuers.",
        "Borsa Istanbul’s sustainability ecosystem matters both for capital attraction and for the reputational quality of Turkish listed issuers.",
      ],
      tr: [
        "Sürdürülebilirlik endeksleri, raporlama rehberleri ve yeşil borç aracı göstergeleri; çevresel konumlanmanın borsa rekabetinin giderek parçası hâline geldiğini göstermektedir.",
        "İklim düzenlemeleri ve dönüşüm finansmanı; özellikle ihracatçılar ve enerji yoğun ihraççılar için zaman içinde sektör liderliğini yeniden fiyatlayabilir.",
        "Borsa İstanbul’un sürdürülebilirlik ekosistemi, hem sermaye çekimi hem de Türk ihraççıların itibar kalitesi açısından önem taşımaktadır.",
      ],
    },
  },
  {
    key: "legal",
    color: "from-amber-300/20 to-fuchsia-500/10",
    title: { en: "Legal", tr: "Hukuki" },
    insights: {
      en: [
        "Capital-market confidence depends on transparent enforcement, investor protection, disclosure discipline, and credible market-surveillance practices.",
        "New sustainability reporting standards and crypto-asset regulation broaden the legal perimeter affecting issuers, intermediaries, and investors.",
        "Listing rule updates designed to support larger IPOs show that regulatory calibration can influence market depth and issuance quality.",
      ],
      tr: [
        "Sermaye piyasası güveni; şeffaf uygulama, yatırımcı korunması, kamuyu aydınlatma disiplini ve güvenilir piyasa gözetimi uygulamalarına bağlıdır.",
        "Yeni sürdürülebilirlik raporlama standartları ve kripto varlık düzenlemeleri; ihraççıları, aracı kurumları ve yatırımcıları etkileyen hukuki çerçeveyi genişletmektedir.",
        "Daha büyük halka arzları desteklemek için yapılan kotasyon kuralı güncellemeleri, düzenleyici kalibrasyonun piyasa derinliğini ve ihraç kalitesini etkileyebildiğini göstermektedir.",
      ],
    },
  },
] as const;

export const swotMatrix = {
  strengths: {
    en: [
      "Large and expanding domestic investor base provides liquidity support even when foreign flows soften.",
      "Multi-asset platform depth across equities, debt, derivatives, and precious metals broadens strategic relevance.",
      "Strong IPO and issuance pipeline reinforces Borsa Istanbul’s role in funding Turkish corporates.",
    ],
    tr: [
      "Genişleyen yerli yatırımcı tabanı, yabancı akımlar zayıfladığında bile likidite desteği sağlar.",
      "Hisse, borçlanma araçları, türevler ve kıymetli madenler boyunca uzanan çoklu varlık derinliği stratejik önemi artırır.",
      "Güçlü halka arz ve ihraç hattı, Borsa İstanbul’un Türk şirketlerinin finansmanındaki rolünü pekiştirir.",
    ],
  },
  weaknesses: {
    en: [
      "Valuation multiples remain sensitive to inflation, currency volatility, and shifting credibility perceptions.",
      "Retail-heavy participation can amplify momentum swings and reduce informational efficiency in stress periods.",
      "Foreign ownership remains below historical comfort zones, limiting rerating depth relative to peers.",
    ],
    tr: [
      "Değerleme çarpanları, enflasyon, kur oynaklığı ve değişen güvenilirlik algılarına duyarlı kalmaktadır.",
      "Perakende ağırlıklı katılım, stres dönemlerinde momentum dalgalanmalarını artırabilir ve bilgi etkinliğini azaltabilir.",
      "Yabancı sahiplik oranı tarihsel rahatlık seviyelerinin altında kalarak benzer piyasalara göre yeniden fiyatlama derinliğini sınırlar.",
    ],
  },
  opportunities: {
    en: [
      "Policy normalization and falling risk premia could catalyze stronger foreign reallocation into Turkish equities.",
      "Sustainability products, participation finance, and thematic indices can deepen market sophistication.",
      "Education-driven retail formalization can gradually improve holding quality and broaden strategic capital-market participation.",
    ],
    tr: [
      "Politika normalleşmesi ve düşen risk primleri, Türk hisselerine daha güçlü yabancı yeniden tahsis akımlarını tetikleyebilir.",
      "Sürdürülebilirlik ürünleri, katılım finansı ve tematik endeksler piyasa sofistikasyonunu derinleştirebilir.",
      "Eğitim destekli perakende yatırımcı kurumsallaşması, zamanla yatırımcı kalitesini iyileştirip stratejik katılımı genişletebilir.",
    ],
  },
  threats: {
    en: [
      "Macro instability or renewed policy uncertainty could quickly pressure multiples, flows, and confidence.",
      "Geopolitical shocks can widen the discount applied to Turkish risk assets regardless of local liquidity strength.",
      "Regulatory or disclosure shortcomings could weaken the institutional appeal needed for deeper foreign participation.",
    ],
    tr: [
      "Makro istikrarsızlık veya yenilenen politika belirsizliği, çarpanları, akımları ve güveni hızla baskılayabilir.",
      "Jeopolitik şoklar, yerel likidite güçlü olsa bile Türk risk varlıklarına uygulanan iskontoyu artırabilir.",
      "Düzenleyici veya kamuyu aydınlatma alanındaki eksikler, daha derin yabancı katılım için gereken kurumsal çekiciliği zayıflatabilir.",
    ],
  },
} as const;

export const sectorBreakdown = [
  {
    name: { en: "Holding & investment", tr: "Holding ve yatırım" },
    value: 12.8,
  },
  { name: { en: "Banks", tr: "Bankalar" }, value: 10.4 },
  { name: { en: "REITs", tr: "GYO'lar" }, value: 5.6 },
  { name: { en: "Other sectors", tr: "Diğer sektörler" }, value: 71.2 },
] as const;

export const investorOwnership = [
  { period: "2024-end", foreign: 38.0, domestic: 62.0 },
  { period: "2025-end", foreign: 37.1, domestic: 62.9 },
  { period: "Mar-26", foreign: 35.8, domestic: 64.2 },
  { period: "Apr-26", foreign: 35.7, domestic: 64.3 },
] as const;

export const recommendations = [
  {
    audience: "investors",
    title: {
      en: "Focus on quality liquidity and regime discipline",
      tr: "Kaliteli likiditeye ve rejim disiplinine odaklanın",
    },
    body: {
      en: "Investors should treat BIST as a structurally compelling but regime-sensitive market, prioritizing liquid leaders, policy-sensitive sectors, and disciplined risk sizing over narrative-only exposure.",
      tr: "Yatırımcılar, BIST’i yapısal olarak cazip ancak rejime duyarlı bir piyasa olarak ele almalı; sadece anlatıya dayalı pozisyonlar yerine likit liderleri, politika duyarlı sektörleri ve disiplinli risk boyutlandırmasını öne çıkarmalıdır.",
    },
  },
  {
    audience: "policymakers",
    title: {
      en: "Strengthen credibility to unlock rerating",
      tr: "Yeniden fiyatlama için güvenilirliği güçlendirin",
    },
    body: {
      en: "Policy consistency, transparent regulation, and institutional trust remain the clearest levers for attracting deeper foreign capital and reducing the discount applied to Turkish equities.",
      tr: "Politika tutarlılığı, şeffaf düzenleme ve kurumsal güven; daha derin yabancı sermaye çekmek ve Türk hisselerine uygulanan iskontoyu azaltmak için en net kaldıraçlardır.",
    },
  },
  {
    audience: "educators",
    title: {
      en: "Use BIST as a live teaching case in market structure",
      tr: "BIST’i piyasa yapısı için canlı bir öğretim vakası olarak kullanın",
    },
    body: {
      en: "Borsa Istanbul offers a rich classroom example of how inflation, investor behavior, regulation, exchange technology, and sustainability policy interact within an emerging equity market.",
      tr: "Borsa İstanbul; enflasyon, yatırımcı davranışı, düzenleme, borsa teknolojisi ve sürdürülebilirlik politikasının gelişen bir hisse piyasasında nasıl etkileştiğini göstermek için güçlü bir öğretim örneği sunar.",
    },
  },
] as const;
