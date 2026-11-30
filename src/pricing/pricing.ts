export function meetsMinimum(quantity: number, minOrderQty: number): boolean {
  return quantity >= minOrderQty;
}
