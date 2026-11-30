import { redisPipeline, redisCommand } from "@/lib/redis";
import type { RoomPlayer } from "./route";

const room = "portfolio:community:players";
const playerKey = (id: string) => `portfolio:community:player:${id}`;
export async function roomSnapshot(now = Date.now()) {
  const results = await redisPipeline([["ZREMRANGEBYSCORE", room, 0, now - 15000], ["ZCARD",room], ["ZREVRANGE",room,0,49]]);
  if (!results || typeof results[1] !== "number" || !Array.isArray(results[2])) return null;
  const ids = results[2] as string[];
  if (!ids.length) return { players: [], count: results[1] };
  const records = await redisCommand<(string | RoomPlayer | null)[]>(["MGET", ...ids.map(playerKey)]);
  if (!Array.isArray(records)) return null;
  const players = records.flatMap(record => {
    try {
      const player = typeof record === "string" ? JSON.parse(record) as RoomPlayer : record;
      return player && player.updatedAt > now - 15000 ? [player] : [];
    } catch { return []; }
  });
  return { players, count: results[1] };
}
export async function publishPlayer(player: RoomPlayer) {
  const results = await redisPipeline([["SET",playerKey(player.id),JSON.stringify(player),"EX",20],["ZADD",room,player.updatedAt,player.id]]);
  return Boolean(results?.length === 2 && results.every(result => result !== null));
}
export async function removePlayer(id: string) {
  const results = await redisPipeline([["ZREM",room,id],["DEL",playerKey(id)]]);
  return Boolean(results?.length === 2 && results.every(result => result !== null));
}
