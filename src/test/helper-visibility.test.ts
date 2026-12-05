import { afterEach, describe, expect, it } from "vitest";
import { helperVisible, setHelperVisible } from "@/lib/helper-visibility";

afterEach(() => localStorage.removeItem("bacflow-hide-nova"));

describe("Nova visibility setting", () => {
  it("can hide Nova and retain that choice in device storage", () => {
    setHelperVisible(false);
    expect(helperVisible()).toBe(false);
    expect(localStorage.getItem("bacflow-hide-nova")).toBe("1");
  });
  it("can show Nova again", () => {
    setHelperVisible(false);
    setHelperVisible(true);
    expect(helperVisible()).toBe(true);
  });
});