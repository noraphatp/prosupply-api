import type { Pool } from "pg";
import { InvalidOrderError, OutOfStockError } from "./errors";
import { lineTotal } from "./lineTotal";
import type { Tier } from "./tiers";

export type OrderItemInput = { productId: number; quantity: number };

export type PlacedOrder = {
  orderId: number;
  totalCents: number;
  items: { productId: number; quantity: number; lineTotalCents: number }[];
};

export async function placeOrder(
  pool: Pool,
  customerId: number,
  items: OrderItemInput[],
): Promise<PlacedOrder> {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const customerResult = await client.query<{ tier: Tier }>(
      "SELECT tier FROM customers WHERE id = $1",
      [customerId],
    );
    const customer = customerResult.rows[0];
    if (!customer) {
      throw new InvalidOrderError(`Customer ${customerId} not found`);
    }

    const lines = [];
    for (const item of items) {
      const productResult = await client.query<{ price: string; min_order_qty: number }>(
        "SELECT price, min_order_qty FROM products WHERE id = $1",
        [item.productId],
      );
      const product = productResult.rows[0];
      if (!product) {
        throw new InvalidOrderError(`Product ${item.productId} not found`);
      }

      const priceCents = Math.round(Number(product.price) * 100);
      const lineTotalCents = lineTotal(priceCents, item.quantity, product.min_order_qty, customer.tier);

      const stockResult = await client.query(
        "UPDATE products SET stock = stock - $1 WHERE id = $2 AND stock >= $1",
        [item.quantity, item.productId],
      );
      if (stockResult.rowCount === 0) {
        throw new OutOfStockError(`Not enough stock for product ${item.productId}`);
      }

      lines.push({ productId: item.productId, quantity: item.quantity, lineTotalCents });
    }

    const totalCents = lines.reduce((sum, line) => sum + line.lineTotalCents, 0);

    const orderResult = await client.query<{ id: number }>(
      "INSERT INTO orders (customer_id, total_cents) VALUES ($1, $2) RETURNING id",
      [customerId, totalCents],
    );
    const orderId = orderResult.rows[0]!.id;

    for (const line of lines) {
      await client.query(
        "INSERT INTO order_items (order_id, product_id, quantity, line_total_cents) VALUES ($1, $2, $3, $4)",
        [orderId, line.productId, line.quantity, line.lineTotalCents],
      );
    }

    await client.query("COMMIT");
    return { orderId, totalCents, items: lines };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
