import { createHmac, randomUUID } from "node:crypto";

const day = 86_400;
async function command(args: (string | number)[]) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token || new URL(url).protocol !== "https:") throw new Error("Rate limit storage unavailable");
  const response = await fetch(url, {
    method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(args), signal: AbortSignal.timeout(8000), cache: "no-store",
  });
  if (!response.ok) throw new Error("Rate limit storage unavailable");
  const data = await response.json();
  if (data.error) throw new Error("Rate limit storage unavailable");
  return data.result;
}

export async function reserveContact(email: string) {
  const secret = process.env.CONTACT_RATE_LIMIT_SECRET;
  if (!secret) throw new Error("Rate limit secret unavailable");
  const key = `portfolio:contact:v1:${createHmac("sha256", secret).update(email.trim().toLowerCase()).digest("hex")}`;
  const id = randomUUID();
  // Atomic NX reservation prevents concurrent sends across server instances.
  // Retain the reservation on ambiguous provider/network results to avoid duplicates.
  const result = await command(["SET", key, id, "NX", "EX", day]);
  if (result !== "OK") return null;
  return {
    accepted: () => command(["EVAL", "if redis.call('GET',KEYS[1]) == ARGV[1] then return redis.call('EXPIRE',KEYS[1],ARGV[2]) else return 0 end", 1, key, id, day]),
    release: () => command(["EVAL", "if redis.call('GET',KEYS[1]) == ARGV[1] then return redis.call('DEL',KEYS[1]) else return 0 end", 1, key, id]),
  };
}
