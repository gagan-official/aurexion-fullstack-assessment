import { randomUUID } from "node:crypto";

const SLIDING_WINDOW_SCRIPT = `
local time = redis.call('TIME')
local now = (tonumber(time[1]) * 1000) + math.floor(tonumber(time[2]) / 1000)
local windowMs = tonumber(ARGV[1])
local limit = tonumber(ARGV[2])
local key = KEYS[1]

redis.call('ZREMRANGEBYSCORE', key, '-inf', now - windowMs)
local count = redis.call('ZCARD', key)

if count < limit then
  redis.call('ZADD', key, now, ARGV[3])
  redis.call('PEXPIRE', key, windowMs)
  return {1, limit - count - 1, 0}
end

local oldest = redis.call('ZRANGE', key, 0, 0, 'WITHSCORES')
local retryAfter = math.max(1, math.ceil((tonumber(oldest[2]) + windowMs - now) / 1000))
return {0, 0, retryAfter}
`;

export function createRateLimiter(redisClient, { limit = 100, windowSec = 60 } = {}) {
  if (!Number.isInteger(limit) || limit < 1) {
    throw new RangeError("limit must be a positive integer");
  }
  if (!Number.isInteger(windowSec) || windowSec < 1) {
    throw new RangeError("windowSec must be a positive integer");
  }

  const windowMs = windowSec * 1000;

  return async function rateLimit(userId) {
    if (userId === undefined || userId === null || String(userId).length === 0) {
      throw new TypeError("userId is required");
    }

    const result = await redisClient.eval(SLIDING_WINDOW_SCRIPT, {
      keys: [`rate_limit:${userId}`],
      arguments: [String(windowMs), String(limit), randomUUID()],
    });

    if (!Array.isArray(result) || result.length !== 3) {
      throw new Error("Redis returned an invalid rate-limit result");
    }

    const [allowed, remaining, retryAfter] = result.map(Number);
    return allowed === 1
      ? { allowed: true, remaining }
      : { allowed: false, remaining: 0, retryAfter };
  };
}

export function createRateLimitMiddleware(redisClient, options = {}) {
  const { getUserId = (request) => request.user?.id ?? request.ip } = options;
  const { limit = 100, windowSec = 60 } = options;
  const checkLimit = createRateLimiter(redisClient, { limit, windowSec });

  return async function rateLimitMiddleware(request, response, next) {
    try {
      const result = await checkLimit(getUserId(request));
      response.setHeader("RateLimit-Limit", String(limit));
      response.setHeader("RateLimit-Remaining", String(result.remaining));

      if (!result.allowed) {
        response.setHeader("Retry-After", String(result.retryAfter));
        response.status(429).json({ error: "Too many requests" });
        return;
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}
