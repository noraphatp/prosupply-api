import type {
  Product,
  ProductPage,
  ProductPageQuery,
  ProductRepository,
} from "./product";

export class ProductNotFoundError extends Error {
  constructor(id: number) {
    super(`Product ${id} not found`);
  }
}

export function createProductService(productRepository: ProductRepository) {
  return {
    async listProducts(query: ProductPageQuery): Promise<ProductPage> {
      // Ask for one extra row: if it comes back, there is another page.
      const rows = await productRepository.findPage({
        ...query,
        limit: query.limit + 1,
      });
      const hasMore = rows.length > query.limit;
      const items = hasMore ? rows.slice(0, query.limit) : rows;
      const nextCursor = hasMore ? items[items.length - 1]!.id : null;
      return { items, nextCursor };
    },

    async getProduct(id: number): Promise<Product> {
      const product = await productRepository.findById(id);

      if (!product) {
        throw new ProductNotFoundError(id);
      }

      return product;
    },
  };
}

export type ProductService = ReturnType<typeof createProductService>;
