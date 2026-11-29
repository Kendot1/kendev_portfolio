import { createHmac, randomUUID } from "node:crypto";

const day = 86_400;
const memoryAttempts = new Map<string, number>();

async function command(args: (string | number)[]) {
  const rawUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const rawToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!rawUrl || !rawToken) throw new Error("Rate limit storage unavailable");

  const url = rawUrl.replace(/[\r\n]/g, "").replace(/\/$/, "");
  const token = rawToken.replace(/[\r\n]/g, "");
  if (!url.startsWith("https://")) throw new Error("Rate limit storage unavailable");

  const response = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(args),
    signal: AbortSignal.timeout(8000),
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Rate limit storage unavailable");
  const data = await response.json();
  if (data.error) throw new Error("Rate limit storage unavailable");
  return data.result;
}

export async function reserveContact(email: string) {
  const secret = process.env.CONTACT_RATE_LIMIT_SECRET?.trim() || "portfolio-rate-limit-default-secret";
  const emailKey = createHmac("sha256", secret).update(email.trim().toLowerCase()).digest("hex");
  const key = `portfolio:contact:v1:${emailKey}`;
  const id = randomUUID();

  // 1. Attempt distributed Upstash Redis reservation
  try {
    if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
      const result = await command(["SET", key, id, "NX", "EX", day]);
      if (result !== "OK") return null;
      return {
        accepted: () =>
          command([
            "EVAL",
            "if redis.call('GET',KEYS[1]) == ARGV[1] then return redis.call('EXPIRE',KEYS[1],ARGV[2]) else return 0 end",
            1,
            key,
            id,
            day,
          ]).catch(() => {}),
        release: () =>
          command([
            "EVAL",
            "if redis.call('GET',KEYS[1]) == ARGV[1] then return redis.call('DEL',KEYS[1]) else return 0 end",
            1,
            key,
            id,
          ]).catch(() => {}),
      };
    }
  } catch (err) {
    console.warn("Upstash contact rate limiter unavailable, falling back to memory:", err);
  }

  // 2. Resilient in-memory fallback rate limiting (24 hours per email)
  const now = Date.now();
  for (const [k, expires] of memoryAttempts.entries()) {
    if (expires <= now) memoryAttempts.delete(k);
  }

  const existingExpiration = memoryAttempts.get(emailKey);
  if (existingExpiration && existingExpiration > now) {
    return null; // One message per email every 24 hours
  }

  memoryAttempts.set(emailKey, now + day * 1000);

  return {
    accepted: async () => {},
    release: async () => {
      memoryAttempts.delete(emailKey);
    },
  };
}
