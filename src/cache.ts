import { Redis } from "ioredis";

export type Cache = {
  get(key: string): Promise<string | null>;
  set(key: string, value: string, ttlSeconds: number): Promise<void>;
};

export function createRedisCache(redisUrl: string): Cache {
  // enableOfflineQueue: false → if Redis is down, fail straight away
  // instead of waiting, so the API can fall back to the database.
  const redis = new Redis(redisUrl, { enableOfflineQueue: false });
  redis.on("error", (error) => {
    console.error("Redis cache error:", error.message);
  });

  return {
    async get(key) {
      return redis.get(key);
    },
    async set(key, value, ttlSeconds) {
      await redis.set(key, value, "EX", ttlSeconds);
    },
  };
}

// Used in tests and when REDIS_URL isn't set: never has anything cached.
export const noCache: Cache = {
  async get() {
    return null;
  },
  async set() {},
};
