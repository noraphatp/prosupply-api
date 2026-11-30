import { describe, it, expect } from "vitest";
import { meetsMinimum, bulkDiscountPercent } from "./pricing";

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

describe("bulkDiscountPercent", () => {
  it("gives no discount for 1 unit", () => {
    expect(bulkDiscountPercent(1)).toBe(0);
  });
  it.each([
    [9, 0], 
    [10, 5],
    [49, 5], 
    [50, 10], 
  ])("%i units gets %i percent off", (quantity, expected) => {
    expect(bulkDiscountPercent(quantity)).toBe(expected);
  });
});
