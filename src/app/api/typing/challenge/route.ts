import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { getRandomWords } from "@/lib/word-bank";
import { redisCommand } from "@/lib/redis";

export const dynamic = "force-dynamic";

const CHALLENGE_PREFIX = "portfolio:typing:chal:";
const CHALLENGE_TTL_SECONDS = 600; // 10 minutes

export async function GET() {
  const challengeId = randomUUID();
  const words = getRandomWords(60);
  const createdAt = Date.now();

  const stored = await redisCommand([
    "SET",
    `${CHALLENGE_PREFIX}${challengeId}`,
    JSON.stringify({ words, createdAt }),
    "EX",
    CHALLENGE_TTL_SECONDS,
  ]);

  if (!stored) {
    return NextResponse.json(
      { error: "Typing challenge service temporarily unavailable", unavailable: true },
      { status: 503 }
    );
  }

  return NextResponse.json(
    {
      challengeId,
      words,
      targetDurationSec: 30,
    },
    {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    }
  );
}
