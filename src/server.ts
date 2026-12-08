import { createApp } from "./app";
import { pool } from "./db";
import {
  createQueueOrderEvents,
  noOrderEvents,
} from "./modules/ordering/orderEvents";
import { createRedisCache, noCache } from "./cache";

const redisUrl = process.env.REDIS_URL;
const orderEvents = redisUrl ? createQueueOrderEvents(redisUrl) : noOrderEvents;
if (!redisUrl) {
  console.log("REDIS_URL not set: order notifications are switched off");
}

const cache = redisUrl ? createRedisCache(redisUrl) : noCache;

const app = createApp(pool, orderEvents, cache);

const PORT = Number(process.env.PORT ?? 4000);
app.listen(PORT, () => {
  console.log(`API running on ${PORT}`);
});
