import { NextRequest, NextResponse } from "next/server";
import { redisPipeline, redisCommand } from "@/lib/redis";

export const dynamic = "force-dynamic";

const ROOM_PLAYERS_KEY = "portfolio:community:players";
const PLAYER_PREFIX = "portfolio:community:player:";
const ROOM_SESSION_TTL_MS = 20000; // 20s inactive threshold for room players

export type RoomPlayer = {
  id: string;
  nickname: string;
  outfitId: string;
  x: number;
  y: number;
  facing: "down" | "up" | "left" | "right";
  isWalking: boolean;
  isWaving: boolean;
  joinedAt: number;
  updatedAt: number;
};

// GET: returns list of active players in the room & current player count
export async function GET() {
  const now = Date.now();
  const threshold = now - ROOM_SESSION_TTL_MS;

  // Prune expired players from sorted set
  await redisCommand(["ZREMRANGEBYSCORE", ROOM_PLAYERS_KEY, "0", threshold]);

  // Fetch all active player IDs
  const activeIds = await redisCommand<string[]>(["ZREVRANGE", ROOM_PLAYERS_KEY, "0", "-1"]);

  if (!activeIds || !Array.isArray(activeIds)) {
    return NextResponse.json({ players: [], count: 0, unavailable: false });
  }

  if (activeIds.length === 0) {
    return NextResponse.json({ players: [], count: 0, unavailable: false });
  }

  // Fetch player details
  const mgetArgs = activeIds.map((id) => `${PLAYER_PREFIX}${id}`);
  const rawPlayerData = await redisCommand<(string | null)[]>(["MGET", ...mgetArgs]);

  const players: RoomPlayer[] = [];
  if (Array.isArray(rawPlayerData)) {
    for (const item of rawPlayerData) {
      if (item) {
        try {
          const parsed = JSON.parse(item);
          players.push(parsed);
        } catch {
          // ignore corrupted entry
        }
      }
    }
  }

  return NextResponse.json(
    {
      players,
      count: players.length,
      unavailable: false,
    },
    {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    }
  );
}

// POST: join room or sync position / state / wave
export async function POST(request: NextRequest) {
  let body: Partial<RoomPlayer> & { action?: "join" | "leave" | "sync" } = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const { id, nickname, outfitId, x, y, facing, isWalking, isWaving, action = "sync" } = body;

  if (!id || typeof id !== "string" || id.length > 128) {
    return NextResponse.json({ error: "Missing or invalid player ID" }, { status: 400 });
  }

  const now = Date.now();

  if (action === "leave") {
    await redisPipeline([
      ["ZREM", ROOM_PLAYERS_KEY, id],
      ["DEL", `${PLAYER_PREFIX}${id}`],
    ]);
    return NextResponse.json({ success: true, left: true });
  }

  // Bound spatial coordinates within room boundaries (approx 0 to 760 x, 0 to 480 y)
  const clampedX = Math.max(20, Math.min(740, Number(x) || 120));
  const clampedY = Math.max(30, Math.min(450, Number(y) || 240));

  const cleanNick = (nickname || "")
    .replace(/[^a-zA-Z0-9_\-\s]/g, "")
    .trim()
    .slice(0, 16);

  const cleanFacing = ["down", "up", "left", "right"].includes(facing as string)
    ? (facing as "down" | "up" | "left" | "right")
    : "down";

  // Fetch or create player record
  let playerRecord: RoomPlayer;
  const existingRaw = await redisCommand<string>(["GET", `${PLAYER_PREFIX}${id}`]);
  if (existingRaw) {
    try {
      const parsed = JSON.parse(existingRaw);
      playerRecord = {
        ...parsed,
        nickname: cleanNick || parsed.nickname || "Explorer",
        outfitId: outfitId || parsed.outfitId || "cyber",
        x: clampedX,
        y: clampedY,
        facing: cleanFacing,
        isWalking: Boolean(isWalking),
        isWaving: Boolean(isWaving),
        updatedAt: now,
      };
    } catch {
      playerRecord = {
        id,
        nickname: cleanNick || "Explorer",
        outfitId: outfitId || "cyber",
        x: clampedX,
        y: clampedY,
        facing: cleanFacing,
        isWalking: Boolean(isWalking),
        isWaving: Boolean(isWaving),
        joinedAt: now,
        updatedAt: now,
      };
    }
  } else {
    playerRecord = {
      id,
      nickname: cleanNick || "Explorer",
      outfitId: outfitId || "cyber",
      x: clampedX,
      y: clampedY,
      facing: cleanFacing,
      isWalking: Boolean(isWalking),
      isWaving: Boolean(isWaving),
      joinedAt: now,
      updatedAt: now,
    };
  }

  // Save to Redis: ZADD in room set with timestamp score, and SET player data key with TTL
  await redisPipeline([
    ["ZADD", ROOM_PLAYERS_KEY, now, id],
    ["SET", `${PLAYER_PREFIX}${id}`, JSON.stringify(playerRecord), "EX", 30],
  ]);

  return NextResponse.json({
    success: true,
    player: playerRecord,
  });
}
