import { describe, expect, it } from "vitest";
import type { Product } from "./product";
import { createProductService, ProductNotFoundError } from "./productService";

const rice: Product = {
  id: 2,
  name: "Jasmine Rice 15kg",
  category: "dry-goods",
  unit: "bag",
  price: 520,
  minOrderQty: 2,
  stock: 80,
};

const fakeRepository = {
  async findAll() {
    return [rice];
  },
  async findById(id: number) {
    return id === 2 ? rice : null;
  },
};

describe("productService", () => {
  const service = createProductService(fakeRepository);

  it("lists all products", async () => {
    expect(await service.listProducts()).toEqual([rice]);
  });

  it("gets one product", async () => {
    expect(await service.getProduct(2)).toEqual(rice);
  });

  it("throws when the product does not exist", async () => {
    await expect(service.getProduct(999)).rejects.toThrow(ProductNotFoundError);
  });
});
