import type { BetterAuthRateLimitStorage } from "better-auth";
import { redis } from "@/lib/redis";

// Atomic so concurrent requests can't slip past the limit.
const SCRIPT = `
local count = redis.call("INCR", KEYS[1])
if count == 1 then redis.call("EXPIRE", KEYS[1], ARGV[1]) end
local ttl = redis.call("TTL", KEYS[1])
if ttl < 0 then
  redis.call("EXPIRE", KEYS[1], ARGV[1])
  ttl = tonumber(ARGV[1])
end
return {count, ttl}
`;

export const upstashRateLimitStorage: BetterAuthRateLimitStorage = {
  consume: async (key, { window, max }) => {
    const [count, ttl] = await redis.eval<string[], [number, number]>(
      SCRIPT,
      [`better-auth:rl:${key}`],
      [String(window)]
    );
    if (count <= max) return { allowed: true, retryAfter: null };
    return { allowed: false, retryAfter: ttl > 0 ? ttl : window };
  },
};
