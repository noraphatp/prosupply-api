import type { Pool } from "pg";
import { InvalidOrderError } from "./errors";

export async function restock(
  pool: Pool, 
  productId: number, 
  amount: number, 
): Promise<void> {
  if (!Number.isInteger(amount) || amount < 1 || amount > 2147483647) {
    throw new InvalidOrderError("Amount must be a positive whole number");
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const result = await client.query(
      "UPDATE products SET stock = stock + $1 WHERE id = $2",
      [amount, productId], 
    );

    if (result.rowCount === 0) {
      throw new InvalidOrderError(`Product ${productId} not found`);
    }

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error; 
  } finally {
    client.release();
  }
}
