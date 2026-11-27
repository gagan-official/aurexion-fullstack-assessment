import assert from "node:assert/strict";
import test from "node:test";
import { createRateLimiter } from "./index.js";

test("allows a request and reports the remaining quota", async () => {
  let call;
  const redisClient = {
    async eval(script, options) {
      call = { script, options };
      return [1, 99, 0];
    },
  };

  const checkLimit = createRateLimiter(redisClient);
  assert.deepEqual(await checkLimit("user-42"), {
    allowed: true,
    remaining: 99,
  });
  assert.equal(call.options.keys[0], "rate_limit:user-42");
  assert.equal(call.options.arguments[0], "60000");
  assert.match(call.script, /ZREMRANGEBYSCORE/);
  assert.match(call.script, /ZADD/);
});

test("returns a retry delay when the sliding window is full", async () => {
  const checkLimit = createRateLimiter(
    { eval: async () => [0, 0, 17] },
    { limit: 1, windowSec: 60 },
  );

  assert.deepEqual(await checkLimit("user-42"), {
    allowed: false,
    remaining: 0,
    retryAfter: 17,
  });
});

test("rejects invalid limits and missing user IDs", async () => {
  assert.throws(
    () => createRateLimiter({ eval() {} }, { limit: 0 }),
    /limit must be a positive integer/,
  );

  const checkLimit = createRateLimiter({ eval() {} });
  await assert.rejects(checkLimit(), /userId is required/);
});
