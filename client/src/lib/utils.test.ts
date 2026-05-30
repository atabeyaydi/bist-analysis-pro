import { describe, expect, it } from "vitest";
import { cn } from "./utils";

describe("cn", () => {
  it("merges standard classes correctly", () => {
    expect(cn("px-2", "py-2")).toBe("px-2 py-2");
  });

  it("handles conditional classes", () => {
    expect(cn("px-2", true && "py-2", false && "mx-2")).toBe("px-2 py-2");
  });

  it("resolves tailwind class conflicts", () => {
    expect(cn("p-2", "p-4")).toBe("p-4");
  });

  it("handles arrays", () => {
    expect(cn(["px-2", "py-2"])).toBe("px-2 py-2");
  });

  it("handles objects", () => {
    expect(cn({ "px-2": true, "py-2": false })).toBe("px-2");
  });

  it("handles falsy values gracefully", () => {
    expect(cn("px-2", null, undefined, "", false, 0)).toBe("px-2");
  });
});
