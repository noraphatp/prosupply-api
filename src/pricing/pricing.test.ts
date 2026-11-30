import { describe, it, expect } from "vitest";
import { meetsMinimum } from "./pricing";

describe("meetsMinimum", () => {
  it("rejects a quantity below the minimum", () => {
    expect(meetsMinimum(4, 5)).toBe(false);
  });
  it("accepts a quantity equal to the minimum", () => {
    expect(meetsMinimum(5, 5)).toBe(true);
  });

  it("accepts a quantity above the minimum", () => {
    expect(meetsMinimum(6, 5)).toBe(true);
  });
});
