import { describe, expect, it } from "vitest";
import type { Product, ProductPageQuery } from "./product";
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

const oil: Product = { ...rice, id: 3, name: "Cooking Oil 18L" };
const fries: Product = {
  ...rice,
  id: 6,
  name: "Frozen French Fries 2kg",
  category: "frozen",
};
const allProducts = [rice, oil, fries];

const fakeRepository = {
  async findPage({ limit, afterId, category }: ProductPageQuery) {
    return allProducts
      .filter((p) => p.id > afterId)
      .filter((p) => category === undefined || p.category === category)
      .slice(0, limit);
  },
  async findById(id: number) {
    return id === 2 ? rice : null;
  },
};

describe("productService", () => {
  const service = createProductService(fakeRepository);

  it("returns a page and a cursor when there are more products", async () => {
    const page = await service.listProducts({ limit: 2, afterId: 0 });

    expect(page.items).toEqual([rice, oil]);
    expect(page.nextCursor).toBe(3);
  });

  it("returns a null cursor on the last page", async () => {
    const page = await service.listProducts({ limit: 2, afterId: 3 });

    expect(page.items).toEqual([fries]);
    expect(page.nextCursor).toBeNull();
  });

  it("gets one product", async () => {
    expect(await service.getProduct(2)).toEqual(rice);
  });

  it("throws when the product does not exist", async () => {
    await expect(service.getProduct(999)).rejects.toThrow(ProductNotFoundError);
  });
});
