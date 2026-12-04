import { Router } from "express";
import type { Pool } from "pg";
import { InvalidOrderError, OutOfStockError } from "./errors";
import { placeOrder, type OrderItemInput } from "./placeOrder";
import type { OrderEvents } from "./orderEvents";

function isPositiveInt(value: unknown): value is number {
  return (
    Number.isInteger(value) &&
    (value as number) >= 1 &&
    (value as number) <= 2147483647
  );
}

export function createOrderRoutes(pool: Pool, orderEvents: OrderEvents) {
  const router = Router();

  router.post("/", async (req, res) => {
    const { customerId, items } = req.body ?? {};

    if (!isPositiveInt(customerId)) {
      res
        .status(400)
        .json({ error: "customerId must be a positive whole number" });
      return;
    }

    if (!Array.isArray(items) || items.length === 0) {
      res.status(400).json({ error: "items must be a non-empty array" });
      return;
    }

    for (const item of items) {
      if (!isPositiveInt(item?.productId) || !isPositiveInt(item?.quantity)) {
        res
          .status(400)
          .json({
            error: "each item needs a positive whole productId and quantity",
          });
        return;
      }
    }

    const productIds = items.map((item: OrderItemInput) => item.productId);
    if (new Set(productIds).size !== productIds.length) {
      res.status(400).json({ error: "each product can only appear once" });
      return;
    }

    try {
      const order = await placeOrder(pool, customerId, items);

      orderEvents.orderCreated(order, customerId).catch((error) => {
        console.error("Could not publish order.created:", error);
      });

      res.status(201).json(order);
    } catch (error) {
      if (error instanceof InvalidOrderError) {
        res.status(400).json({ error: error.message });
        return;
      }
      if (error instanceof OutOfStockError) {
        res.status(409).json({ error: error.message });
        return;
      }
      throw error;
    }
  });

  return router;
}
