import type { Product, ProductRepository } from "./product";

export class ProductNotFoundError extends Error {
  constructor(id: number) {
    super(`Product ${id} not found`);
  }
}

export function createProductService(productRepository: ProductRepository) {
  return {
    async listProducts(): Promise<Product[]> {
      return productRepository.findAll();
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