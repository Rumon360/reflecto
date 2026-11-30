import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

export const redis = Redis.fromEnv();

export const reviewSubmitRatelimit = new Ratelimit({
  redis,
  prefix: "ratelimit:review-submit",
  limiter: Ratelimit.slidingWindow(5, "1 m"),
});

export const reviewsApiRatelimit = new Ratelimit({
  redis,
  prefix: "ratelimit:reviews-api",
  limiter: Ratelimit.slidingWindow(60, "1 m"),
});

export function getClientIp(headers: Headers, ip?: string) {
  return (
    ip ??
    headers.get("x-real-ip") ??
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown"
  );
}
