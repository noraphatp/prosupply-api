import { describe, expect, it } from "vitest";
import { lineTotal } from "./lineTotal";

describe("lineTotal", () => {
  it("multiplies price by quantity", () => {
    expect(lineTotal(10000, 5, 1, "bronze")).toBe(50000);
  });
  it("takes off the bulk discount", () => {
    expect(lineTotal(10000, 10, 1, "bronze")).toBe(95000);
  });
  it("takes off the tier discount after the bulk discount", () => {
    expect(lineTotal(10000, 10, 1, "gold")).toBe(95000 * 0.95);
  });
  it("rejects a quantity below the minimum", () => {
    expect(() => lineTotal(8900, 3, 5, "bronze")).toThrow("Minimum order is 5");
  });
});
