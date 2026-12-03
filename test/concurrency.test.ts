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

describe("ordering the last units at the same time", () => {
  it("sells exactly 5 of the last 5 units", async () => {
    await testPool.query("UPDATE products SET stock = 5 WHERE id = 3");

    const sendOrder = () =>
      request(app)
        .post("/orders")
        .send({ customerId: 1, items: [{ productId: 3, quantity: 1 }] });

    const responses = await Promise.all(Array.from({ length: 10 }, sendOrder));
    const statuses = responses.map((res) => res.status);

    expect(statuses.filter((status) => status === 201)).toHaveLength(5); // 5 orders succeeded
    expect(statuses.filter((status) => status === 409)).toHaveLength(5); // 5 orders failed due to out of stock
    expect(await stockOf(3)).toBe(0); // stock is now 0
  });
});
