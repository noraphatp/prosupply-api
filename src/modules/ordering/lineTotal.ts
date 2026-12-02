import { bulkDiscountPercent, meetsMinimum } from "./pricing";
import { tierStrategies, type Tier } from "./tiers";
import { InvalidOrderError } from "./errors";

export function lineTotal(
  unitPriceCents: number,
  quantity: number,
  minOrderQty: number,
  tier: Tier,
): number {
  if (!meetsMinimum(quantity, minOrderQty)) {
    throw new InvalidOrderError(`Minimum order is ${minOrderQty}`);
  }

  const subtotal = unitPriceCents * quantity;
  const discountPercent = bulkDiscountPercent(quantity);
  const discountedSubtotal = Math.round(subtotal * (1 - discountPercent / 100));
  return tierStrategies[tier](discountedSubtotal);
}