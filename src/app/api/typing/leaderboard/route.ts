import { NextRequest, NextResponse } from "next/server";
import { getIsoWeekKey } from "@/lib/word-bank";
import { redisCommand } from "@/lib/redis";

export const dynamic = "force-dynamic";

const LB_ALLTIME = "portfolio:typing:lb:alltime";
const LB_WEEK_PREFIX = "portfolio:typing:lb:week:";

export type LeaderboardEntry = {
  id: string;
  nickname: string;
  wpm: number;
  accuracy: number;
  timestamp: number;
};

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const period = searchParams.get("period") === "weekly" ? "weekly" : "alltime";

  const key = period === "weekly" ? `${LB_WEEK_PREFIX}${getIsoWeekKey()}` : LB_ALLTIME;

  const rawEntries = await redisCommand<string[]>(["ZREVRANGE", key, 0, 19]);

  if (!rawEntries) {
    return NextResponse.json(
      { entries: [], period, unavailable: true },
      { status: 503 }
    );
  }

  const entries: LeaderboardEntry[] = [];
  for (const item of rawEntries) {
    try {
      const parsed = typeof item === "string" ? JSON.parse(item) : item;
      entries.push({
        id: parsed.id || String(Math.random()),
        nickname: parsed.nickname || "Anonymous",
        wpm: Number(parsed.wpm) || 0,
        accuracy: Number(parsed.accuracy) || 0,
        timestamp: Number(parsed.timestamp) || Date.now(),
      });
    } catch {
      // Skip invalid items
    }
  }

  return NextResponse.json(
    { entries, period, unavailable: false },
    {
      headers: {
        "Cache-Control": "public, s-maxage=10, stale-while-revalidate=30",
      },
    }
  );
}
