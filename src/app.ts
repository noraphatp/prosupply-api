import express from "express";
import type { Pool } from "pg";
import { createProductRepository } from "./modules/catalogue/productRepository";
import { createProductRoutes } from "./modules/catalogue/productRoutes";
import { createProductService } from "./modules/catalogue/productService";
import { createOrderRoutes } from "./modules/ordering/orderRoutes";
import {
  noOrderEvents,
  type OrderEvents,
} from "./modules/ordering/orderEvents";
import { noCache, type Cache } from "./cache";

export function createApp(
  pool: Pool,
  orderEvents: OrderEvents = noOrderEvents,
  cache: Cache = noCache,
) {
  const app = express();
  app.use(express.json());

  const productRepository = createProductRepository(pool);
  const productService = createProductService(productRepository, cache);

  app.get("/health", (req, res) => {
    res.json({ status: "ok", version: 2 });
  });

  app.get("/hello/:name", (req, res) => {
    res.json({ message: `Hi ${req.params.name}` });
  });

  app.use("/products", createProductRoutes(productService));
  app.use("/orders", createOrderRoutes(pool, orderEvents));

  return app;
}
