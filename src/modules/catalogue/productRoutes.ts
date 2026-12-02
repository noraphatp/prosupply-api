import { Router } from "express";
import { ProductNotFoundError, type ProductService } from "./productService";

export function createProductRoutes(productService: ProductService) {
  const router = Router();

  router.get("/", async (req, res) => {
    const products = await productService.listProducts();
    res.json(products);
  });

  router.get("/:id", async (req, res) => {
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
  return router;
}
