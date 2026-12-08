import { Queue } from "bullmq";
import type { PlacedOrder } from "./placeOrder";

export type OrderEvents = {
  orderCreated(order: PlacedOrder, customerId: number): Promise<void>;
};

export function createQueueOrderEvents(redisUrl: string): OrderEvents {
  const queue = new Queue("notifications", {
    connection: { url: redisUrl },
    defaultJobOptions: {
      attempts: 3,
      backoff: { type: "exponential", delay: 1000 },
    },
  });
  queue.on("error", (error) => {
    console.error("Redis queue error:", error.message);
  });

  return {
    async orderCreated(order, customerId) {
      await queue.add("order.created", {
        orderId: order.orderId,
        customerId,
        totalCents: order.totalCents,
      });
    },
  };
}

export const noOrderEvents: OrderEvents = {
  async orderCreated() {},
};
