import { NextRequest, NextResponse } from "next/server";
import { redisCommand, redisPipeline } from "@/lib/redis";

export const dynamic = "force-dynamic";

const LIKES_COUNT_KEY = "portfolio:likes:count";
const LEGACY_POKES_KEY = "portfolio:pokes:count";
const LIKES_SET_KEY = "portfolio:likes:visitors";

async function getOrInitTotalLikes(): Promise<number | null> {
  let countVal = await redisCommand<string | number>(["GET", LIKES_COUNT_KEY]);
  if (countVal === null) {
    // Check if legacy poke count exists to carry over
    const legacyVal = await redisCommand<string | number>(["GET", LEGACY_POKES_KEY]);
    const initial = legacyVal !== null ? Math.max(0, Number(legacyVal) || 0) : 0;
    const setOk = await redisCommand(["SET", LIKES_COUNT_KEY, initial, "NX"]);
    if (setOk === null && (await redisCommand(["PING"])) === null) {
      return null;
    }
    countVal = initial;
  }
  return Number(countVal) || 0;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const visitorId = searchParams.get("visitorId")?.trim();

  const total = await getOrInitTotalLikes();
  if (total === null) {
    return NextResponse.json({ unavailable: true, count: null, hasLiked: false }, { status: 503 });
  }

  let hasLiked = false;
  if (visitorId) {
    const isMember = await redisCommand<number>(["SISMEMBER", LIKES_SET_KEY, visitorId]);
    hasLiked = isMember === 1;
  }

  return NextResponse.json(
    { count: total, hasLiked, unavailable: false },
    {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    }
  );
}

export async function POST(request: NextRequest) {
  let body: { visitorId?: string; action?: "like" | "unlike" } = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }

  const { visitorId, action } = body;
  if (!visitorId || typeof visitorId !== "string" || visitorId.length > 128) {
    return NextResponse.json({ error: "Missing or invalid visitorId" }, { status: 400 });
  }

  const total = await getOrInitTotalLikes();
  if (total === null) {
    return NextResponse.json({ unavailable: true, error: "Service unavailable" }, { status: 503 });
  }

  // Check current liked state
  const isMember = await redisCommand<number>(["SISMEMBER", LIKES_SET_KEY, visitorId]);
  if (isMember === null) {
    return NextResponse.json({ unavailable: true, error: "Service unavailable" }, { status: 503 });
  }

  const alreadyLiked = isMember === 1;

  if (action === "like") {
    // If already liked, idempotent return current count
    if (alreadyLiked) {
      return NextResponse.json({ success: true, count: total, hasLiked: true, idempotent: true });
    }

    // Atomic like: add to set, increment count
    const res = await redisPipeline([
      ["SADD", LIKES_SET_KEY, visitorId],
      ["INCR", LIKES_COUNT_KEY],
    ]);

    if (!res || res[1] === null) {
      return NextResponse.json({ unavailable: true, error: "Service unavailable" }, { status: 503 });
    }

    const newCount = Number(res[1]);
    return NextResponse.json({ success: true, count: newCount, hasLiked: true });
  } else if (action === "unlike") {
    // If not currently liked, idempotent return current count
    if (!alreadyLiked) {
      return NextResponse.json({ success: true, count: total, hasLiked: false, idempotent: true });
    }

    // Atomic unlike: remove from set, decrement count (bounded >= 0)
    const res = await redisPipeline([
      ["SREM", LIKES_SET_KEY, visitorId],
      ["DECR", LIKES_COUNT_KEY],
    ]);

    if (!res || res[1] === null) {
      return NextResponse.json({ unavailable: true, error: "Service unavailable" }, { status: 503 });
    }

    let newCount = Number(res[1]);
    if (newCount < 0) {
      newCount = 0;
      await redisCommand(["SET", LIKES_COUNT_KEY, 0]);
    }

    return NextResponse.json({ success: true, count: newCount, hasLiked: false });
  }

  return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}
