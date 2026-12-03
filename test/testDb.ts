import { readFileSync } from "node:fs";
import pg from "pg";

export const testPool = new pg.Pool({
  connectionString:
    process.env.TEST_DATABASE_URL ??
    "postgres://prosupply:prosupply@localhost:5432/prosupply_test",
});

export async function resetDatabase() {
  await testPool.query(
    "TRUNCATE order_items, orders, customers, products, categories RESTART IDENTITY CASCADE",
  );
  await testPool.query(readFileSync("db/seed.sql", "utf8"));
  await testPool.query(readFileSync("db/seed_customers.sql", "utf8"));
}

export async function stockOf(productId: number): Promise<number> {
  const result = await testPool.query<{ stock: number }>(
    "SELECT stock FROM products WHERE id = $1",
    [productId],
  );
  return result.rows[0]!.stock;
}
