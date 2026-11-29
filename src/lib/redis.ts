export async function redisCommand<T = unknown>(args: (string | number)[]): Promise<T | null> {
  const rawUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();

  if (!rawUrl || !token) {
    return null;
  }

  const cleanUrl = rawUrl.replace(/[\r\n]/g, "").replace(/\/$/, "");
  const cleanToken = token.replace(/[\r\n]/g, "");

  if (!cleanUrl.startsWith("https://")) {
    return null;
  }

  try {
    const response = await fetch(cleanUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cleanToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(args),
      signal: AbortSignal.timeout(6000),
      cache: "no-store",
    });

    if (!response.ok) return null;
    const data = await response.json();
    if (data.error) return null;
    return data.result as T;
  } catch {
    return null;
  }
}

export async function redisPipeline(commands: (string | number)[][]): Promise<unknown[] | null> {
  const rawUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();

  if (!rawUrl || !token) {
    return null;
  }

  const cleanUrl = rawUrl.replace(/[\r\n]/g, "").replace(/\/$/, "");
  const cleanToken = token.replace(/[\r\n]/g, "");

  if (!cleanUrl.startsWith("https://")) {
    return null;
  }

  try {
    const response = await fetch(`${cleanUrl}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cleanToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(commands),
      signal: AbortSignal.timeout(6000),
      cache: "no-store",
    });

    if (!response.ok) return null;
    const data = await response.json();
    if (!Array.isArray(data)) return null;
    return data.map((d: { result?: unknown; error?: unknown }) => (d.error ? null : d.result));
  } catch {
    return null;
  }
}
