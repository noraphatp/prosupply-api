import { Router } from "express";
import { ProductNotFoundError, type ProductService } from "./productService";

export function createProductRoutes(productService: ProductService) {
  const router = Router();

  router.get("/", async (req, res) => {
    const limit =
      req.query.limit === undefined ? 10 : Number(req.query.limit);
    const cursor =
      req.query.cursor === undefined ? 0 : Number(req.query.cursor);
    const category = req.query.category;

    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      res
        .status(400)
        .json({ error: "limit must be a whole number from 1 to 100" });
      return;
    }

    if (!Number.isInteger(cursor) || cursor < 0 || cursor > 2147483647) {
      res
        .status(400)
        .json({ error: "cursor must be a whole number, 0 or more" });
      return;
    }

    if (category !== undefined && typeof category !== "string") {
      res.status(400).json({ error: "category must be a single value" });
      return;
    }

    const page = await productService.listProducts({
      limit,
      afterId: cursor,
      category,
    });
    res.json(page);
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
