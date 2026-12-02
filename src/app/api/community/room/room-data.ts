import { redisCommand } from "@/lib/redis";
import { toX, toZ, zoneAt } from "@/components/community/studio-world";
import type { RoomPlayer } from "./route";

const prefix = "portfolio:community:v2:";
// GEO uses small offsets around the equator to index neighbors in floor units.
const script = `
local active, geo = KEYS[1], KEYS[2]
local id, now, prefix, payload = ARGV[1], tonumber(ARGV[2]), ARGV[3], ARGV[4]
local cutoff = now - 15000
for _, expired in ipairs(redis.call('ZRANGEBYSCORE', active, '-inf', cutoff)) do
  redis.call('ZREM', geo, expired)
end
redis.call('ZREMRANGEBYSCORE', active, '-inf', cutoff)
if id == '' then return redis.call('ZCARD', active) end
local key = prefix .. 'visitor:' .. id
local oldZone = redis.call('HGET', key, 'zone')
local zone = ARGV[5]
if oldZone and oldZone ~= zone then redis.call('ZREM', prefix .. 'zone:' .. oldZone, id) end
if payload == 'leave' then
  redis.call('ZREM', active, id)
  redis.call('ZREM', geo, id)
  redis.call('DEL', key)
  return 1
end
local zoneKey = prefix .. 'zone:' .. zone
redis.call('HSET', key, 'zone', zone)
if redis.call('HGET', key, 'payload') ~= payload or redis.call('PTTL', key) < 15000 then
  redis.call('HSET', key, 'payload', payload)
  redis.call('HSET', key, 'updatedAt', now)
  redis.call('HSETNX', key, 'joinedAt', now)
  redis.call('EXPIRE', key, 20)
end
redis.call('ZADD', active, now, id)
redis.call('ZADD', zoneKey, now, id)
redis.call('EXPIRE', zoneKey, 20)
redis.call('ZREMRANGEBYSCORE', zoneKey, '-inf', cutoff)
redis.call('GEOADD', geo, ARGV[6], ARGV[7], id)
local result = {redis.call('ZCARD', active), redis.call('ZCARD', zoneKey)}
for _, peer in ipairs(redis.call('GEORADIUS', geo, ARGV[6], ARGV[7], 145, 'm', 'ASC', 'COUNT', 25)) do
  if peer ~= id and #result < 26 then
    local row = redis.call('HMGET', prefix .. 'visitor:' .. peer, 'payload', 'joinedAt', 'updatedAt')
    if row[1] then result[#result+1] = row end
  end
end
return result
`;
const command = (id: string, now: number, ...args: (string | number)[]) => ["EVAL", script, 2, `${prefix}active`, `${prefix}positions`, id, now, prefix, ...args];

export async function roomSnapshot() {
  const count = await redisCommand<number>(command("", Date.now()));
  return typeof count === "number" ? { count } : null;
}

export async function publishPlayer({ joinedAt, updatedAt, ...player }: RoomPlayer) {
  const zone = zoneAt(player.x,player.y);
  const response = await redisCommand<[number, number, ...[string, string, string][]]>(command(player.id, Math.max(joinedAt,updatedAt), JSON.stringify(player), zone, toX(player.x)*.00009, toZ(player.y)*.00009));
  if (!Array.isArray(response)) return null;
  const [count, zoneCount, ...peers] = response;
  return { count, zoneCount, zone, players: peers.map(([record, joined, updated]): RoomPlayer => ({ ...JSON.parse(record), joinedAt: Number(joined), updatedAt: Number(updated) })) };
}

export async function removePlayer(id: string) {
  return (await redisCommand<number>(command(id, Date.now(), "leave"))) === 1;
}
