import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { getRandomWords } from "@/lib/word-bank";
import { redisCommand } from "@/lib/redis";
import { CHALLENGE_PREFIX, CHALLENGE_TTL, RANKED_SECONDS, RANKED_WORDS } from "@/lib/typing-score";

export const dynamic = "force-dynamic";

export async function GET() {
  const challengeId = randomUUID();
  const words = getRandomWords(RANKED_WORDS);
  const createdAt = Date.now();

  const stored = await redisCommand([
    "SET",
    `${CHALLENGE_PREFIX}${challengeId}`,
    JSON.stringify({ words, createdAt }),
    "EX",
    CHALLENGE_TTL,
  ]);

  if (stored !== "OK") {
    return NextResponse.json(
      { error: "Typing challenge service temporarily unavailable", unavailable: true },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    {
      challengeId,
      words,
      targetDurationSec: RANKED_SECONDS,
    },
    {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    }
  );
}
