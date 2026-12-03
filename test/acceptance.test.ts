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

// Customers: 1 = Corner Cafe (bronze), 3 = Grand Hotel (gold)
// Products:  1 = Drinking Water (min 5, stock 200), 3 = Cooking Oil (stock 40)

describe("Story 1: a buyer orders less than the minimum", () => {
  it("Given water has a minimum order of 5, when Corner Cafe orders 3, then they get a 400 saying 'Minimum order is 5' and stock is unchanged", async () => {
    // When
    const res = await request(app)
      .post("/orders")
      .send({ customerId: 1, items: [{ productId: 1, quantity: 3 }] });

    // Then
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Minimum order is 5");
    expect(await stockOf(1)).toBe(200);
  });
});

describe("Story 2: loyal customers pay less", () => {
  it("Given Corner Cafe is bronze and Grand Hotel is gold, when both order 10 waters, then Grand Hotel pays less", async () => {
    // When
    const bronze = await request(app)
      .post("/orders")
      .send({ customerId: 1, items: [{ productId: 1, quantity: 10 }] });
    const gold = await request(app)
      .post("/orders")
      .send({ customerId: 3, items: [{ productId: 1, quantity: 10 }] });

    // Then
    expect(bronze.status).toBe(201);
    expect(gold.status).toBe(201);
    expect(bronze.body.totalCents).toBe(84550);
    expect(gold.body.totalCents).toBe(80323);
  });
});

describe("Story 3: an order is all or nothing", () => {
  it("Given oil has 40 in stock, when Corner Cafe orders 10 waters and 41 oil, then they get a 409 and neither stock changes", async () => {
    // When
    const res = await request(app)
      .post("/orders")
      .send({
        customerId: 1,
        items: [
          { productId: 1, quantity: 10 },
          { productId: 3, quantity: 41 },
        ],
      });

    // Then
    expect(res.status).toBe(409);
    expect(await stockOf(1)).toBe(200);
    expect(await stockOf(3)).toBe(40);
  });
});
