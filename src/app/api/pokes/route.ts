import { NextRequest, NextResponse } from "next/server";
import { redisCommand, redisPipeline } from "@/lib/redis";

export const dynamic = "force-dynamic";

const POKES_COUNT_KEY = "portfolio:pokes:count";
const IDEMP_PREFIX = "portfolio:pokes:idemp:";
const RATE_PREFIX = "portfolio:pokes:rate:";
const MAX_POKES_PER_MINUTE = 15;

export async function GET() {
  const countVal = await redisCommand<string | number>(["GET", POKES_COUNT_KEY]);
  if (countVal === null) {
    // If Redis is unreachable, indicate unavailable
    return NextResponse.json({ unavailable: true, count: null }, { status: 503 });
  }

  const count = Number(countVal) || 0;
  return NextResponse.json(
    { count, unavailable: false },
    {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    }
  );
}

export async function POST(request: NextRequest) {
  let body: { pokeId?: string; clientId?: string } = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }

  const { pokeId, clientId } = body;
  if (!pokeId || typeof pokeId !== "string" || pokeId.length > 128) {
    return NextResponse.json({ error: "Missing or invalid pokeId" }, { status: 400 });
  }
  if (!clientId || typeof clientId !== "string" || clientId.length > 128) {
    return NextResponse.json({ error: "Missing or invalid clientId" }, { status: 400 });
  }

  // 1. Check idempotency (deduplicate retries)
  const idempKey = `${IDEMP_PREFIX}${pokeId}`;
  const idempResult = await redisCommand<string>(["SET", idempKey, "1", "NX", "EX", 86400]);

  if (idempResult === null) {
    // Redis offline or command failed
    // But check if it failed due to Redis down vs NX not set
    // Let's test if Redis is alive by checking count
    const countCheck = await redisCommand<string | number>(["GET", POKES_COUNT_KEY]);
    if (countCheck === null) {
      return NextResponse.json({ unavailable: true, error: "Service unavailable" }, { status: 503 });
    }
    // NX condition failed: this pokeId was already processed!
    // Return current count without double-incrementing.
    return NextResponse.json({
      success: true,
      deduplicated: true,
      count: Number(countCheck) || 0,
    });
  }

  // 2. Rate limiting spam: max 15 per minute per client
  const rateKey = `${RATE_PREFIX}${clientId}`;
  const ratePipeline = [
    ["INCR", rateKey],
    ["TTL", rateKey],
  ];
  const rateResults = await redisPipeline(ratePipeline);

  if (!rateResults || rateResults[0] === null) {
    return NextResponse.json({ unavailable: true, error: "Service unavailable" }, { status: 503 });
  }

  const currentRate = Number(rateResults[0]);
  const currentTtl = Number(rateResults[1]);

  if (currentTtl === -1) {
    await redisCommand(["EXPIRE", rateKey, 60]);
  }

  if (currentRate > MAX_POKES_PER_MINUTE) {
    const curCount = (await redisCommand<string | number>(["GET", POKES_COUNT_KEY])) ?? 0;
    return NextResponse.json(
      {
        error: "Rate limit reached. Please wait a moment before poking again.",
        count: Number(curCount) || 0,
        rateLimited: true,
      },
      { status: 429 }
    );
  }

  // 3. Atomic increment of durable poke counter
  const newCount = await redisCommand<number>(["INCR", POKES_COUNT_KEY]);
  if (newCount === null) {
    return NextResponse.json({ unavailable: true, error: "Service unavailable" }, { status: 503 });
  }

  return NextResponse.json({
    success: true,
    count: Number(newCount),
  });
}
