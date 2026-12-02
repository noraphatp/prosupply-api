import express from "express";
import { pool } from "./db";
import { createProductRepository } from "./modules/catalogue/productRepository";
import { createProductRoutes } from "./modules/catalogue/productRoutes";
import { createProductService } from "./modules/catalogue/productService";
import { createOrderRoutes } from "./modules/ordering/orderRoutes";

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

app.use("/products", createProductRoutes(productService));

app.use("/orders", createOrderRoutes(pool));

const PORT = 4000;
app.listen(PORT, () => {
  console.log(`API running on http://localhost:${PORT}`);
});
