import Redis from "ioredis";
import { withTimeout } from "./timeout";

const globalForRedis = globalThis as unknown as {
  redisClient: Redis | null | undefined;
  memoryRateLimits: Map<string, { count: number; expiresAt: number }> | undefined;
};

const memoryRateLimits =
  globalForRedis.memoryRateLimits ?? new Map<string, { count: number; expiresAt: number }>();
globalForRedis.memoryRateLimits = memoryRateLimits;

export function getRedisClient(): Redis | null {
  if (globalForRedis.redisClient !== undefined) {
    return globalForRedis.redisClient;
  }
  const url = process.env.REDIS_URL;
  if (!url) {
    globalForRedis.redisClient = null;
    return null;
  }
  try {
    const client = new Redis(url, {
      maxRetriesPerRequest: 2,
      lazyConnect: true,
      enableOfflineQueue: false,
    });
    client.on("error", () => {
      // Gracefully fall back when Redis is offline in local dev
    });
    globalForRedis.redisClient = client;
    return client;
  } catch {
    globalForRedis.redisClient = null;
    return null;
  }
}

export async function getCachedJson<T>(key: string): Promise<T | null> {
  const redis = getRedisClient();
  if (!redis) return null;
  try {
    const raw = await redis.get(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export async function setCachedJson(key: string, value: unknown, ttlSeconds = 300): Promise<void> {
  const redis = getRedisClient();
  if (!redis) return;
  try {
    await redis.set(key, JSON.stringify(value), "EX", ttlSeconds);
  } catch {
    // Cache miss is non-fatal
  }
}

export async function invalidateCache(key: string): Promise<void> {
  const redis = getRedisClient();
  if (!redis) return;
  try {
    await redis.del(key);
  } catch {
    // Non-fatal
  }
}

/** Whether Redis answers in time. Never throws. */
export async function isRedisReachable(timeoutMs: number): Promise<boolean> {
  const redis = getRedisClient();
  if (!redis) return false;
  try {
    // The client connects on its first command, and that command fails: connect before asking
    if (redis.status === "wait") await withTimeout(redis.connect(), timeoutMs);
    return (await withTimeout(redis.ping(), timeoutMs)) === "PONG";
  } catch {
    return false;
  }
}

export async function checkRateLimit(
  key: string,
  maxRequests = 5,
  windowSeconds = 600,
): Promise<{ allowed: boolean; remaining: number }> {
  const redis = getRedisClient();
  if (redis) {
    try {
      const count = await redis.incr(key);
      if (count === 1) {
        await redis.expire(key, windowSeconds);
      }
      return {
        allowed: count <= maxRequests,
        remaining: Math.max(0, maxRequests - count),
      };
    } catch {
      // Fall through to memory limiter
    }
  }

  const now = Date.now();
  const entry = memoryRateLimits.get(key);
  if (!entry || entry.expiresAt <= now) {
    memoryRateLimits.set(key, { count: 1, expiresAt: now + windowSeconds * 1000 });
    return { allowed: true, remaining: maxRequests - 1 };
  }
  entry.count += 1;
  return {
    allowed: entry.count <= maxRequests,
    remaining: Math.max(0, maxRequests - entry.count),
  };
}
