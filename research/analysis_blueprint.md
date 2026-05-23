# BIST Analysis Blueprint

## Framework Selection

The primary framework for the application will be **PESTEL**, because the user asked for a market-level business analysis rather than a single-company operating model. PESTEL is the strongest fit for Borsa Istanbul because it explains how political stability, macroeconomic volatility, investor behavior, digital market infrastructure, sustainability regulation, and capital-markets law collectively shape exchange performance and valuation. **SWOT** will be used as a secondary synthesis layer, translating the external environment and exchange structure into strategic strengths, weaknesses, opportunities, and threats.

## Strategic Narrative

The application will present Borsa Istanbul as a market with strong domestic participation, expanding product depth, growing sustainability architecture, and strategic geopolitical relevance, while also facing recurring macroeconomic volatility, foreign-capital sensitivity, inflation pressure, currency weakness, and regulatory credibility questions. The narrative should remain useful for three audiences at once: investors, policymakers, and educators.

## Bilingual Content Model

All user-facing content will be maintained in two parallel language layers.

| Content Area       | English Approach                                                                     | Turkish Approach                                                                                                                                                                                                                                 |
| ------------------ | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Navigation         | Use exact labels required by the user: Overview, PESTEL, SWOT, Charts, Key Takeaways | Mirror the section meaning with accurate Turkish equivalents inside body copy while keeping the required navigation labels intact if needed for compliance, or present a bilingual nav treatment that preserves the exact English labels visibly |
| Analytical text    | Professional finance language with concise institutional tone                        | Accurate financial Turkish with equivalent meaning rather than literal word-for-word machine phrasing                                                                                                                                            |
| Chart labels       | Short, presentation-friendly titles and tooltip copy                                 | Equivalent short-form Turkish labels matched to the same data structures                                                                                                                                                                         |
| Forecasting panels | Explicitly labeled as simulated educational outputs                                  | Explicitly labeled as simulated educational outputs in Turkish with the same cautionary meaning                                                                                                                                                  |

The implementation should use a structured translation object rather than inline conditional strings, so every heading, paragraph, chip, chart label, card title, tooltip label, and recommendation can switch consistently.

## Section Architecture

| Section       | Purpose                                              | Content Direction                                                                           |
| ------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Overview      | Establish market authority immediately               | Hero, animated KPIs, premium summary text, credibility chips, and headline trend statistics |
| PESTEL        | Deliver full macro-structural analysis               | Six visually distinct cards with dense but readable exchange-specific insights              |
| SWOT          | Convert structural analysis into strategic synthesis | Four-quadrant matrix with concise, realistic statements                                     |
| Charts        | Show evidence visually                               | Historical performance, sector allocation, and foreign-versus-domestic ownership context    |
| Key Takeaways | Translate analysis into action                       | Recommendations tailored separately to investors, policymakers, and educators               |

## Data Model for Charts and KPIs

The visual layer will be built from a curated public-data model anchored in the research files.

| Element                             | Working Source                                                           |
| ----------------------------------- | ------------------------------------------------------------------------ |
| Market cap                          | BIST All Shares total market value from Borsa Istanbul[1]                |
| BIST 100 level                      | Borsa Istanbul home page and Yahoo Finance XU100.IS data[4] [8]          |
| Listed companies                    | SSE Initiative profile for Borsa Istanbul[6]                             |
| Daily volume                        | Borsa Istanbul home page BIST 100 and BIST All Shares values[4]          |
| Historical line chart               | Yahoo Finance public chart data for XU100.IS[8]                          |
| Sector donut chart                  | Borsa Istanbul sectoral distribution view on the BIST All Shares page[1] |
| Foreign vs domestic ownership chart | Garanti BBVA digest of CBRT weekly securities statistics[7]              |

## Forecasting Simulation Positioning

The forecasting environment will be presented as a **Bloomberg-style educational simulation**, not as automated trading advice. It should feel sophisticated, transparent, and comparable in visual depth to professional terminal-style dashboards, while remaining appropriate for education and strategic discussion.

## Forecasting Logic Assumptions

The simulation should combine multiple non-proprietary signal families derived from public price history and public contextual indicators.

| Layer                | Role in Simulation                                                                                    |
| -------------------- | ----------------------------------------------------------------------------------------------------- |
| Trend layer          | Uses moving averages and slope direction to estimate trend persistence                                |
| Momentum layer       | Uses RSI-style and rate-of-change logic to estimate overbought, oversold, and acceleration conditions |
| Volatility layer     | Uses ATR-style range behavior and rolling dispersion to estimate regime risk                          |
| Mean-reversion layer | Uses distance from rolling averages and z-score style logic to assess snapback probability            |
| Regime score         | Combines macro-risk and ownership context into a confidence penalty or uplift                         |
| Ensemble signal      | Produces final directional bias, confidence score, and simulated buy/hold/sell suggestion             |

## Forecast Horizons

The forecasting environment should support the exact horizons confirmed by the user.

| Horizon | User-Facing Label   |
| ------- | ------------------- |
| 1 hour  | Ultra-short-term    |
| 2 hours | Very short-term     |
| 4 hours | Intraday swing      |
| 1 day   | Next session        |
| 3 days  | Short swing         |
| 5 days  | Weekly tactical     |
| 7 days  | Extended short-term |
| 1 month | Strategic tactical  |

Because public intraday history is naturally more limited than end-of-day history, the interface should communicate that shorter horizons have lower explanatory reliability and higher noise sensitivity.

## Simulation Output Structure

Each horizon should return a consistent educational panel.

| Output                | Description                                                      |
| --------------------- | ---------------------------------------------------------------- |
| Direction             | Bullish, Neutral, or Bearish                                     |
| Simulated action      | Buy Bias, Hold Bias, or Reduce Bias                              |
| Confidence            | A bounded score, such as 0-100                                   |
| Supporting indicators | Short explanation of which technical layers are driving the view |
| Risk note             | Brief warning about volatility and model limitations             |

## Compliance and Trust Language

The application should repeatedly make clear that forecasts are simulated analytical outputs built from public historical data and indicators, intended for strategic interpretation, education, and discussion. It should avoid language implying guaranteed returns, personalized financial advice, or executable live brokerage signals.

## Design Implication

The UI should fuse institutional polish with editorial clarity. Visually, it should feel closer to a premium financial intelligence microsite than to a retail trading app. Dense information is appropriate, but the experience must remain legible, elegant, and calm at all screen sizes.

## References

[1]: https://www.borsaistanbul.com/en/index/xutum "BIST ALL SHARES | Borsa İstanbul A.Ş."
[4]: https://www.borsaistanbul.com/en "Borsa Istanbul | Borsa İstanbul A.Ş."
[6]: https://sseinitiative.org/stock-exchange/borsa-istanbul "Borsa Istanbul | SSE Initiative"
[7]: https://www.garantibbvayatirim.com.tr/medium/ResearchReports-Constant-64542.vsf "CBRT's weekly securities, money and banking statistics | Garanti BBVA Securities Research"
[8]: https://finance.yahoo.com/quote/XU100.IS/ "BIST 100 (XU100.IS) | Yahoo Finance"
