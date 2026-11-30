import { NextRequest, NextResponse } from "next/server";
import { redisPipeline } from "@/lib/redis";
import { avatarId } from "@/lib/studio-avatars";

export const dynamic = "force-dynamic";

const PRESENCE_KEY = "portfolio:presence:active";
const SESSION_TTL_MS = 45000; // 45 seconds timeout for inactive sessions

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const browserId = searchParams.get("id")?.trim();

  if (!browserId || browserId.length > 128) {
    return NextResponse.json({ error: "Invalid browser identifier" }, { status: 400 });
  }

  const now = Date.now();
  const threshold = now - SESSION_TTL_MS;

  // Pipeline:
  // 1. Record/refresh heartbeat for this browserId with score = current timestamp
  // 2. Remove any expired sessions older than 45s
  // 3. Count remaining active unique browser sessions
  const pipeline = [
    ["ZADD", PRESENCE_KEY, now, browserId],
    ["ZREMRANGEBYSCORE", PRESENCE_KEY, "0", threshold],
    ["ZCARD", PRESENCE_KEY],
    ["SET", `portfolio:presence:avatar:${browserId}`, avatarId(searchParams.get("avatar")), "EX", 50],
    ["ZREVRANGE", PRESENCE_KEY, 0, 3],
  ];

  const results = await redisPipeline(pipeline);

  if (!results || results[2] === null || results[2] === undefined) {
    return NextResponse.json({ unavailable: true, count: null }, { status: 503 });
  }

  const count = Number(results[2]) || 1;
  const peers = Array.isArray(results[4]) ? (results[4] as string[]).filter(id => id !== browserId).slice(0, 2) : [];
  const profiles = peers.length ? await redisPipeline(peers.map(id => ["GET", `portfolio:presence:avatar:${id}`])) : [];
  const avatars = profiles?.filter(value => typeof value === "string").map(avatarId) ?? [];

  return NextResponse.json(
    { count, avatars, unavailable: false },
    {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    }
  );
}
