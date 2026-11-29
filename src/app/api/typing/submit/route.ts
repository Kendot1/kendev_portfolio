import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { getIsoWeekKey } from "@/lib/word-bank";
import { redisCommand, redisPipeline } from "@/lib/redis";

export const dynamic = "force-dynamic";

const CHALLENGE_PREFIX = "portfolio:typing:chal:";
const SUBMISSION_PREFIX = "portfolio:typing:sub:";
const LB_ALLTIME = "portfolio:typing:lb:alltime";
const LB_WEEK_PREFIX = "portfolio:typing:lb:week:";

export async function POST(request: NextRequest) {
  let body: {
    challengeId?: string;
    nickname?: string;
    typedWords?: string[];
    durationMs?: number;
    optInLeaderboard?: boolean;
  } = {};

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const { challengeId, nickname, typedWords, durationMs, optInLeaderboard } = body;

  if (!challengeId || typeof challengeId !== "string" || challengeId.length > 128) {
    return NextResponse.json({ error: "Missing or invalid challengeId" }, { status: 400 });
  }

  if (!Array.isArray(typedWords)) {
    return NextResponse.json({ error: "typedWords must be an array" }, { status: 400 });
  }

  if (typeof durationMs !== "number" || isNaN(durationMs)) {
    return NextResponse.json({ error: "Invalid durationMs" }, { status: 400 });
  }

  // 1. Fetch challenge from Redis
  const challengeRaw = await redisCommand<string>(["GET", `${CHALLENGE_PREFIX}${challengeId}`]);
  if (!challengeRaw) {
    return NextResponse.json(
      { error: "Challenge expired or not found. Please start a new test." },
      { status: 400 }
    );
  }

  let challengeData: { words: string[]; createdAt: number };
  try {
    challengeData = JSON.parse(challengeRaw);
  } catch {
    return NextResponse.json({ error: "Corrupted challenge data" }, { status: 500 });
  }

  // 2. Reject repeat submissions (idempotent submission lock)
  const subLock = await redisCommand<string>([
    "SET",
    `${SUBMISSION_PREFIX}${challengeId}`,
    "1",
    "NX",
    "EX",
    86400,
  ]);

  if (!subLock) {
    return NextResponse.json(
      { error: "Challenge already submitted. Each test attempt can only be submitted once." },
      { status: 409 }
    );
  }

  // Delete challenge immediately to prevent reuse
  await redisCommand(["DEL", `${CHALLENGE_PREFIX}${challengeId}`]);

  // 3. Validate test duration (30-second mode: 25s - 38s allowable to account for clock/render latency)
  const durationSec = durationMs / 1000;
  if (durationSec < 24 || durationSec > 40) {
    return NextResponse.json(
      { error: "Attempt duration does not match 30-second ranked test criteria." },
      { status: 400 }
    );
  }

  // 4. Recalculate ranked results on the server from the issued challenge
  const challengeWords = challengeData.words;
  let totalTypedChars = 0;
  let correctChars = 0;
  let correctWords = 0;

  for (let i = 0; i < typedWords.length; i++) {
    if (i >= challengeWords.length) break;
    const targetWord = challengeWords[i];
    const typedWord = String(typedWords[i] || "");

    // Account for word characters plus the separating space
    totalTypedChars += typedWord.length + 1;

    if (typedWord === targetWord) {
      correctWords++;
      correctChars += targetWord.length + 1;
    } else {
      let charMatch = 0;
      for (let c = 0; c < Math.min(typedWord.length, targetWord.length); c++) {
        if (typedWord[c] === targetWord[c]) {
          charMatch++;
        }
      }
      correctChars += charMatch;
    }
  }

  const minutes = durationSec / 60;
  const netWpm = Math.max(0, Math.round((correctChars / 5) / minutes));
  const accuracy = Math.min(
    100,
    Math.max(0, Math.round((correctChars / Math.max(1, totalTypedChars)) * 100))
  );

  const cleanNickname = (nickname || "")
    .replace(/[^a-zA-Z0-9_\-\s]/g, "")
    .trim()
    .slice(0, 16) || "Anonymous";

  // 5. Store in leaderboards if visitor opted in
  if (optInLeaderboard) {
    const entry = {
      id: randomUUID(),
      nickname: cleanNickname,
      wpm: netWpm,
      accuracy,
      durationMs: Math.round(durationMs),
      timestamp: Date.now(),
    };

    const entryJson = JSON.stringify(entry);
    const score = netWpm * 1000 + accuracy;
    const weekKey = `${LB_WEEK_PREFIX}${getIsoWeekKey()}`;

    // Add to all-time and weekly sorted sets
    await redisPipeline([
      ["ZADD", LB_ALLTIME, score, entryJson],
      ["ZREMRANGEBYRANK", LB_ALLTIME, 0, -51], // Keep top 50
      ["ZADD", weekKey, score, entryJson],
      ["ZREMRANGEBYRANK", weekKey, 0, -51], // Keep top 50
      ["EXPIRE", weekKey, 86400 * 30], // 30 day TTL for weekly board
    ]);
  }

  return NextResponse.json({
    success: true,
    verifiedResult: {
      wpm: netWpm,
      accuracy,
      durationMs: Math.round(durationMs),
      nickname: cleanNickname,
      wordsTyped: typedWords.length,
      correctWords,
    },
  });
}
