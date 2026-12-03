export function meetsMinimum(quantity: number, minOrderQty: number): boolean {
  return quantity >= minOrderQty;
}

export function bulkDiscountPercent(quantity: number): number {
  if (quantity <= 10) {
    return 0;
  } else if (quantity <= 49) {
    return 5;
  } else {
    return 10;
  }
}