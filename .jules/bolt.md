## 2024-03-24 - React.memo() Opportunity Identified
**Learning:** Found several large React components (MarketGrid, IndicatorStudio, TickerTape) that are re-rendered frequently due to props changes or parent state updates, but are not memoized. MarketGrid in particular does heavy filtering/sorting on a large dataset.
**Action:** Use React.memo() on these components to prevent unnecessary re-renders.
