import type { Pool } from "pg";
import type { Product, ProductPageQuery } from "./product";

type ProductRow = {
  id: number;
  name: string;
  category_slug: string;
  unit: string;
  price: string;
  min_order_qty: number;
  stock: number;
};

function toProduct(row: ProductRow): Product {
  return {
    id: row.id,
    name: row.name,
    category: row.category_slug,
    unit: row.unit,
    price: Number(row.price),
    minOrderQty: row.min_order_qty,
    stock: row.stock,
  };
}

export function createProductRepository(pool: Pool) {
  return {
    async findPage(query: ProductPageQuery): Promise<Product[]> {
      const result = await pool.query<ProductRow>(
        `SELECT * FROM products
         WHERE id > $1
           AND ($2::text IS NULL OR category_slug = $2)
         ORDER BY id
         LIMIT $3`,
        [query.afterId, query.category ?? null, query.limit],
      );
      return result.rows.map(toProduct);
    },

    async findById(id: number): Promise<Product | null> {
      const result = await pool.query<ProductRow>(
        "SELECT * FROM products WHERE id = $1",
        [id],
      );
      const row = result.rows[0];
      return row ? toProduct(row) : null;
    },
  };
}
