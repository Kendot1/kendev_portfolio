import { NextResponse } from "next/server";
import { getIsoWeekKey } from "@/lib/word-bank";
import { redisCommand } from "@/lib/redis";
import { ALL_TIME_BOARD, CHALLENGE_PREFIX, CHALLENGE_TTL, MAX_WORD_LENGTH, RANKED_SECONDS, RANKED_WORDS, WEEK_BOARD_PREFIX, scoreTyping } from "@/lib/typing-score";

export const dynamic = "force-dynamic";

function reply(body: object, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

// Read and compare again inside Redis so concurrent submissions cannot both publish.
const saveScore = `
if redis.call('GET', KEYS[2]) then return 0 end
if redis.call('GET', KEYS[1]) ~= ARGV[1] then return -1 end
if ARGV[4] == 'true' then
  redis.call('ZADD', KEYS[3], ARGV[2], ARGV[3])
  redis.call('ZREMRANGEBYRANK', KEYS[3], 0, -51)
  redis.call('ZADD', KEYS[4], ARGV[2], ARGV[3])
  redis.call('ZREMRANGEBYRANK', KEYS[4], 0, -51)
  redis.call('EXPIRE', KEYS[4], 2592000)
end
redis.call('SET', KEYS[2], '1', 'EX', 86400)
redis.call('DEL', KEYS[1])
return 1`;

export async function POST(request: Request) {
  let body: unknown;
  try { body = await request.json(); } catch { return reply({ error: "Invalid JSON payload." }, 400); }
  if (!body || typeof body !== "object" || Array.isArray(body)) return reply({ error: "Invalid submission." }, 400);
  const { challengeId, typedWords, durationMs, nickname, optInLeaderboard } = body as Record<string, unknown>;
  if (typeof challengeId !== "string" || !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(challengeId)) {
    return reply({ error: "Invalid challenge ID." }, 400);
  }
  if (!Array.isArray(typedWords) || !typedWords.length || typedWords.length > RANKED_WORDS ||
    typedWords.some((word, index) => typeof word !== "string" || word.length > MAX_WORD_LENGTH ||
      /[^\x21-\x7e]/.test(word) || (!word && index < typedWords.length - 1)) || !typedWords[0]) {
    return reply({ error: "Invalid typed words." }, 400);
  }
  if (durationMs !== RANKED_SECONDS * 1000 || (nickname !== undefined && (typeof nickname !== "string" || nickname.length > 64)) ||
    (optInLeaderboard !== undefined && typeof optInLeaderboard !== "boolean")) {
    return reply({ error: "Invalid ranked test settings." }, 400);
  }

  const challengeKey = `${CHALLENGE_PREFIX}${challengeId}`;
  const submissionKey = `portfolio:typing:sub:${challengeId}`;
  const stored = await redisCommand<[string | null, string | null]>(["MGET", challengeKey, submissionKey]);
  if (!stored) return reply({ error: "Ranked scores are temporarily unavailable." }, 503);
  const [raw, submitted] = stored;
  if (submitted) return reply({ error: "This attempt was already submitted." }, 409);
  if (!raw) return reply({ error: "Challenge expired. Start a new test." }, 400);

  let challenge: { words: string[]; createdAt: number };
  try { challenge = JSON.parse(raw); } catch { return reply({ error: "Invalid stored challenge." }, 500); }
  if (!challenge || !Array.isArray(challenge.words) || !challenge.words.every(word => typeof word === "string") || !Number.isFinite(challenge.createdAt)) {
    return reply({ error: "Invalid stored challenge." }, 500);
  }
  const now = Date.now();
  const age = now - challenge.createdAt;
  if (age < durationMs || age >= CHALLENGE_TTL * 1000 || typedWords.length > challenge.words.length) {
    return reply({ error: "Attempt does not match the issued challenge." }, 400);
  }

  const { wpm, accuracy, correctWords, correct } = scoreTyping(challenge.words, typedWords, durationMs);
  if (!correct || !wpm) return reply({ error: "Type some of the prompt correctly before posting a score." }, 400);
  const cleanNickname = (typeof nickname === "string" ? nickname : "").replace(/[^a-zA-Z0-9_\- ]/g, "").trim().slice(0, 16) || "Anonymous";
  const published = optInLeaderboard === true;
  const entry = { id: challengeId, nickname: cleanNickname, wpm, accuracy, durationMs, timestamp: now };
  const saved = await redisCommand<number>([
    "EVAL", saveScore, 4, challengeKey, submissionKey, ALL_TIME_BOARD, `${WEEK_BOARD_PREFIX}${getIsoWeekKey(new Date(now))}`,
    raw, wpm * 1000 + accuracy, JSON.stringify(entry), String(published),
  ]);
  if (saved === 0) return reply({ error: "This attempt was already submitted." }, 409);
  if (saved === -1) return reply({ error: "Challenge expired. Start a new test." }, 400);
  if (saved !== 1) return reply({ error: "Could not save this score. Try again." }, 503);
  return reply({ success: true, published, verifiedResult: { wpm, accuracy, durationMs, nickname: cleanNickname, wordsTyped: typedWords.filter(Boolean).length, correctWords } });
}
