import { Worker } from "bullmq";

type OrderCreated = {
  orderId: number;
  customerId: number;
  totalCents: number;
};

const redisUrl = process.env.REDIS_URL;
if (!redisUrl) {
  throw new Error("REDIS_URL is not set");
}

const failFirstAttempts = Number(process.env.FAIL_FIRST_ATTEMPTS ?? 0);

const worker = new Worker<OrderCreated>(
  "notifications",
  async (job) => {
    if (job.name === "order.created") {
      const attempt = job.attemptsMade + 1;
      console.log(`Attempt ${attempt} for job ${job.id}`);

      if (attempt <= failFirstAttempts) {
        throw new Error("Email service unavailable (simulated)");
      }

      const { orderId, customerId, totalCents } = job.data;
      const total = (totalCents / 100).toFixed(2);
      console.log(
        `📧 Email to customer ${customerId}: order #${orderId} confirmed, total ${total}`,
      );
    }
  },
  { connection: { url: redisUrl } },
);

worker.on("ready", () => {
  console.log("Notifications worker is waiting for jobs...");
});

worker.on("completed", (job) => {
  console.log(`✅ Job ${job.id} (${job.name}) done`);
});

worker.on("failed", (job, error) => {
  console.log(
    `❌ Job ${job?.id} failed (attempt ${job?.attemptsMade}): ${error.message}`,
  );
});
