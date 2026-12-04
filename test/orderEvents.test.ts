import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app";
import type { OrderEvents } from "../src/modules/ordering/orderEvents";
import { resetDatabase, testPool } from "./testDb";

const published: { orderId: number; customerId: number }[] = [];

const fakeOrderEvents: OrderEvents = {
  async orderCreated(order, customerId) {
    published.push({ orderId: order.orderId, customerId });
  },
};

const app = createApp(testPool, fakeOrderEvents);

beforeEach(async () => {
  await resetDatabase();
  published.length = 0;
});

afterAll(async () => {
  await testPool.end();
});

describe("order.created events", () => {
  it("publishes one event after an order is placed", async () => {
    const res = await request(app)
      .post("/orders")
      .send({ customerId: 3, items: [{ productId: 1, quantity: 10 }] });

    expect(res.status).toBe(201);
    expect(published).toEqual([{ orderId: res.body.orderId, customerId: 3 }]);
  });

  it("publishes nothing when the order fails", async () => {
    const res = await request(app)
      .post("/orders")
      .send({ customerId: 1, items: [{ productId: 3, quantity: 41 }] });

    expect(res.status).toBe(409);
    expect(published).toEqual([]);
  });

  it("still returns 201 when publishing fails", async () => {
    const brokenApp = createApp(testPool, {
      async orderCreated() {
        throw new Error("Redis is down");
      },
    });

    const res = await request(brokenApp)
      .post("/orders")
      .send({ customerId: 3, items: [{ productId: 1, quantity: 10 }] });

    expect(res.status).toBe(201);
  });
});
