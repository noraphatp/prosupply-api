import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app";
import { resetDatabase, stockOf, testPool } from "./testDb";

const app = createApp(testPool);

beforeEach(async () => {
  await resetDatabase();
});

afterAll(async () => {
  await testPool.end();
});

describe("GET /products", () => {
  it("returns the first page and a cursor to the next one", async () => {
    const res = await request(app).get("/products?limit=4");

    expect(res.status).toBe(200);
    expect(res.body.items.map((p: { id: number }) => p.id)).toEqual([
      1, 2, 3, 4,
    ]);
    expect(res.body.nextCursor).toBe(4);
  });

  it("follows the cursor to the last page", async () => {
    const res = await request(app).get("/products?limit=4&cursor=4");

    expect(res.status).toBe(200);
    expect(res.body.items.map((p: { id: number }) => p.id)).toEqual([5, 6]);
    expect(res.body.nextCursor).toBeNull();
  });

  it("returns up to 20 products when no limit is given", async () => {
    const res = await request(app).get("/products");

    expect(res.status).toBe(200);
    expect(res.body.items).toHaveLength(6);
    expect(res.body.nextCursor).toBeNull();
  });

  it("filters by category", async () => {
    const res = await request(app).get("/products?category=dry-goods");

    expect(res.status).toBe(200);
    expect(res.body.items.map((p: { name: string }) => p.name)).toEqual([
      "Jasmine Rice 15kg",
      "Cooking Oil 18L",
    ]);
  });

  it.each(["0", "101", "abc", "2.5"])(
    "returns 400 for limit=%s",
    async (limit) => {
      const res = await request(app).get(`/products?limit=${limit}`);

      expect(res.status).toBe(400);
    },
  );

  it("returns 400 for a cursor that is not a number", async () => {
    const res = await request(app).get("/products?cursor=abc");

    expect(res.status).toBe(400);
  });

  it("returns one product", async () => {
    const res = await request(app).get("/products/2");

    expect(res.status).toBe(200);
    expect(res.body.name).toBe("Jasmine Rice 15kg");
  });

  it("returns 404 for a product that does not exist", async () => {
    const res = await request(app).get("/products/999");

    expect(res.status).toBe(404);
  });

  it("returns 400 for an id that is not a number", async () => {
    const res = await request(app).get("/products/abc");

    expect(res.status).toBe(400);
  });
});

describe("POST /orders", () => {
  it("places an order, prices it and reduces stock", async () => {
    const res = await request(app)
      .post("/orders")
      .send({ customerId: 3, items: [{ productId: 1, quantity: 10 }] });

    expect(res.status).toBe(201);
    expect(res.body.totalCents).toBe(80323);
    expect(await stockOf(1)).toBe(190);
  });

  it("rejects an order below the minimum", async () => {
    const res = await request(app)
      .post("/orders")
      .send({ customerId: 1, items: [{ productId: 1, quantity: 2 }] });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Minimum order is 5");
  });

  it("rejects a body with the wrong shape", async () => {
    const res = await request(app)
      .post("/orders")
      .send({ customerId: "3", items: [] });

    expect(res.status).toBe(400);
  });

  it("returns 409 and changes nothing when stock runs out", async () => {
    const res = await request(app)
      .post("/orders")
      .send({
        customerId: 1,
        items: [
          { productId: 2, quantity: 2 },
          { productId: 3, quantity: 41 },
        ],
      });

    expect(res.status).toBe(409);
    expect(await stockOf(2)).toBe(80);
    expect(await stockOf(3)).toBe(40);
  });
});
