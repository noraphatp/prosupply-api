import type {
  Product,
  ProductPage,
  ProductPageQuery,
  ProductRepository,
} from "./product";
import { noCache, type Cache } from "../../cache";

export class ProductNotFoundError extends Error {
  constructor(id: number) {
    super(`Product ${id} not found`);
  }
}

const CACHE_SECONDS = 30;

export function createProductService(
  productRepository: ProductRepository,
  cache: Cache = noCache,
) {
  async function readCache(key: string): Promise<ProductPage | null> {
    try {
      const cached = await cache.get(key);
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null; // cache is down: act as if it's empty
    }
  }

  async function writeCache(key: string, page: ProductPage): Promise<void> {
    try {
      await cache.set(key, JSON.stringify(page), CACHE_SECONDS);
    } catch {
      // cache is down: skip it, the response is still correct
    }
  }

  return {
    async listProducts(query: ProductPageQuery): Promise<ProductPage> {
      const key = `products:${query.category ?? "all"}:${query.afterId}:${query.limit}`;

      const cached = await readCache(key);
      if (cached) {
        return cached;
      }

      // Ask for one extra row: if it comes back, there is another page.
      const rows = await productRepository.findPage({
        ...query,
        limit: query.limit + 1,
      });
      const hasMore = rows.length > query.limit;
      const items = hasMore ? rows.slice(0, query.limit) : rows;
      const nextCursor = hasMore ? items[items.length - 1]!.id : null;
      const page = { items, nextCursor };

      await writeCache(key, page);
      return page;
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
