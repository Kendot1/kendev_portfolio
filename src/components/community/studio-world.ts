import type { RoomPlayer } from "@/app/api/community/room/route";

export type Station = "commons" | "foodcast" | "supremo" | "arcade";
export const STATIONS = [
  { id: "commons", x: 130, y: 285, label: "Commons" },
  { id: "foodcast", x: 327, y: 115, label: "FOODCAST" },
  { id: "supremo", x: 461, y: 115, label: "Supremo Barber" },
  { id: "arcade", x: 635, y: 125, label: "Arcade" },
] as const;
export type Point = { x: number; y: number };
export type StudioWorld = {
  id: string;
  joined: boolean;
  local: Omit<RoomPlayer, "id" | "joinedAt" | "updatedAt">;
  players: RoomPlayer[];
  destination: Point | null;
};
export const toX = (x: number) => (x - 380) / 40;
export const toZ = (y: number) => (y - 240) * 9 / 420;
export const SPAWN = { x: 130, y: 285 };
export const OBSTACLES = [
  [-8.7, -5.3, -4.1, -2.6], [-7.5, -5.9, -1.9, -0.55],
  [-2.65, -.05, -3.7, -1.8], [.72, 3.34, -3.7, -1.8],
  [5.36, 7.4, -3.55, -1.65], [7.65, 8.75, -4.05, -2.55],
];
export function walkable(x: number, y: number) {
  const wx = toX(x), wz = toZ(y);
  return x >= 37 && x <= 723 && y >= 55 && y <= 430 && !OBSTACLES.some(([a,b,c,d]) => wx > a && wx < b && wz > c && wz < d);
}
