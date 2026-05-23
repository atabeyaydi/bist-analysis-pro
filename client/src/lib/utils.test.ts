import { describe, it, expect } from "vitest";
import { cn } from "./utils";

describe("cn", () => {
  it("merges standard classes", () => {
    expect(cn("class1", "class2")).toBe("class1 class2");
  });

  it("merges tailwind classes and resolves conflicts", () => {
    expect(cn("px-2 py-1 bg-red-500", "p-3 bg-blue-500")).toBe("p-3 bg-blue-500");
    expect(cn("text-sm text-center", "text-lg")).toBe("text-center text-lg");
  });

  it("handles conditional classes", () => {
    expect(cn("base-class", { "active-class": true, "inactive-class": false })).toBe("base-class active-class");
  });

  it("handles arrays of classes", () => {
    expect(cn(["class1", "class2"], "class3")).toBe("class1 class2 class3");
  });

  it("ignores falsy values", () => {
    expect(cn("class1", null, undefined, false, 0, "", "class2")).toBe("class1 class2");
  });
});
