import express from "express";
import { pool } from "./db";
import { createProductRepository } from "./modules/catalogue/productRepository";
import {
  createProductService,
  ProductNotFoundError,
} from "./modules/catalogue/productService";

const app = express();
app.use(express.json());

const productRepository = createProductRepository(pool);
const productService = createProductService(productRepository);

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.get("/hello/:name", (req, res) => {
  res.json({ message: `Hi ${req.params.name}` });
});

app.get("/products", async (req, res) => {
  const products = await productService.listProducts();
  res.json(products);
});

app.get("/products/:id", async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
    res.status(400).json({ error: "id must be a positive whole number" });
    return;
  }

  try {
    const product = await productService.getProduct(id);
    res.json(product);
  } catch (error) {
    if (error instanceof ProductNotFoundError) {
      res.status(404).json({ error: "Product not found" });
      return;
    }
    throw error;
  }
});

const PORT = 4000;
app.listen(PORT, () => {
  console.log(`API running on http://localhost:${PORT}`);
});
