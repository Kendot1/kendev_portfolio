import type { RoomPlayer } from "@/app/api/community/room/route";

export type Station = "commons" | "coffee" | "foodcast" | "supremo" | "workspace" | "arcade";
export type Point = { x: number; y: number };
export type StudioWorld = {
  id: string;
  joined: boolean;
  local: Omit<RoomPlayer, "id" | "joinedAt" | "updatedAt">;
  players: RoomPlayer[];
  path: Point[];
  coffee: boolean;
};
export const toX = (x: number) => (x - 380) / 32;
export const toZ = (y: number) => (y - 240) / 27;
export const fromFloor = (x: number, z: number): Point => ({ x: x * 32 + 380, y: z * 27 + 240 });
export const SPAWN = fromFloor(-4.5, 3.1);
// The same footprints drive furniture placement and collision; low floor finishes aren't obstacles.
export const FURNITURE = {
  sofa: [-8.4, 3, 3.4, 1.4], loungeTable: [-8.4, 5.05, 1.65, .9], loungeChair: [-5.8, 5.4, 1.05, 1.05],
  foodcast: [-8.8, -4.75, 2.5, 1.5], supremo: [-5.55, -4.75, 2.5, 1.5],
  foodChair: [-8.8, -3.1, .68, .68], supremoChair: [-5.55, -3.1, .68, .68],
  counter: [-.8, -4.95, 4.5, 1.3], cafeTable: [1.3, -2.55, 1.15, 1.15],
  stoolA: [.05, -2.55, .55, .55], stoolB: [2.6, -2.55, .55, .55],
  meeting: [7.2, -3.45, 2.7, 1.15], meetingA: [6.55, -2.28, .64, .64], meetingB: [7.85, -2.28, .64, .64],
  meetingC: [6.55, -4.6, .64, .64], meetingD: [7.85, -4.6, .64, .64],
  arcade: [7.9, 3.7, 1.75, 1.65], arcadeSeat: [9.5, 5.3, .7, .7],
  plantA: [-10.15, 5.9, .65, .65], plantB: [10.25, -5.65, .65, .65], plantC: [-3.7, -5.9, .64, .64],
} as const;
const obstacles = Object.values(FURNITURE);
export function walkable(x: number, y: number) {
  const wx = toX(x), wz = toZ(y);
  return Math.abs(wx) <= 10.65 && Math.abs(wz) <= 6.4 && !obstacles.some(([cx, cz, w, d]) =>
    Math.abs(wx - cx) < w / 2 + .31 && Math.abs(wz - cz) < d / 2 + .31);
}

function clearSegment(a: Point, b: Point) {
  const steps = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 4);
  for (let i = 1; i <= steps; i++) if (!walkable(a.x + (b.x - a.x) * i / steps, a.y + (b.y - a.y) * i / steps)) return false;
  return true;
}

export function routeTo(start: Point, end: Point): Point[] {
  if (!walkable(end.x, end.y)) return [];
  if (clearSegment(start, end)) return [end];
  const nodes = [{ x: start.x, y: start.y, from: -1 }];
  const grid = 12;
  const seen = new Set<string>();
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    if (clearSegment(node, end)) {
      const route = [end];
      for (let next = i; next > 0; next = nodes[next].from) route.push(nodes[next]);
      return route.reverse();
    }
    for (const [dx, dy] of [[grid, 0], [-grid, 0], [0, grid], [0, -grid]]) {
      const next = { x: node.x + dx, y: node.y + dy, from: i };
      const key = `${next.x}:${next.y}`;
      if (seen.has(key)) continue;
      seen.add(key);
      if (clearSegment(node, next)) nodes.push(next);
    }
  }
  return [];
}
