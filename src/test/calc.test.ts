import { describe, expect, it } from "vitest";
import { calcEvaluate, calcFormat } from "@/lib/calc";

describe("nova calculator", () => {
  it("applies × and ÷ before + and −", () => {
    expect(calcEvaluate("2+3*4")).toBe(14);
    expect(calcEvaluate("10-6/2")).toBe(7);
  });
  it("handles decimals, a leading minus and percent-sized inputs", () => {
    expect(calcEvaluate("1.5+2.25")).toBe(3.75);
    expect(calcEvaluate("-5+3")).toBe(-2);
    expect(calcEvaluate("20/100*50")).toBe(10);
  });
  it("refuses empty, half-typed and divide-by-zero expressions", () => {
    expect(calcEvaluate("")).toBeNull();
    expect(calcEvaluate("5+")).toBeNull();
    expect(calcEvaluate("5/0")).toBeNull();
  });
  it("trims float noise so 0.1 + 0.2 shows 0.3", () => {
    expect(calcFormat(calcEvaluate("0.1+0.2")!)).toBe("0.3");
  });
});
