import { describe, it, expect } from "vitest";
import { meetsMinimum, bulkDiscountPercent } from "./pricing";
import { tierStrategies } from "./tiers";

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

describe("tierStrategies", () => {
  it("bronze pays full price", () => {
    expect(tierStrategies.bronze(100)).toBe(100);
  });

  it("silver gets 3% off", () => {
    expect(tierStrategies.silver(100)).toBe(97);
  });

  it("gold gets 5% off", () => {
    expect(tierStrategies.gold(100)).toBe(95);
  });
    it("rounds to a whole cent", () => {
    expect(tierStrategies.silver(8950)).toBe(8682);
  });
});
