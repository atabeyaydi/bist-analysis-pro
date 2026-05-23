import { describe, expect, it } from "vitest";
import {
  heroKpis,
  navLabels,
  pageCopy,
  pestelCards,
  recommendations,
  sectorBreakdown,
} from "../client/src/lib/bistContent";

describe("bistContent", () => {
  it("keeps the required navigation labels exact in both locales", () => {
    const expected = ["Overview", "PESTEL", "SWOT", "Charts", "Key Takeaways"];

    expect(navLabels.en).toEqual(expected);
    expect(navLabels.tr).toEqual(expected);
  });

  it("provides bilingual copy coverage for the major analytical sections", () => {
    expect(pageCopy.en.heroTitle.length).toBeGreaterThan(20);
    expect(pageCopy.tr.heroTitle.length).toBeGreaterThan(20);
    expect(pageCopy.en.keyTakeawaysTitle).toBeTruthy();
    expect(pageCopy.tr.keyTakeawaysTitle).toBeTruthy();
    expect(pageCopy.en.forecastLabels.horizon["1m"]).toBe("1 month");
    expect(pageCopy.tr.forecastLabels.horizon["1m"]).toBe("1 ay");
  });

  it("covers the required structural data blocks for the page", () => {
    expect(heroKpis).toHaveLength(4);
    expect(pestelCards).toHaveLength(6);
    expect(recommendations).toHaveLength(3);
    expect(
      sectorBreakdown.reduce((sum, item) => sum + item.value, 0)
    ).toBeCloseTo(100, 5);
  });
});
