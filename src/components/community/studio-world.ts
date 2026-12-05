import type { RoomPlayer } from "@/app/api/community/room/route";

export type Station = keyof typeof STATIONS;
export type Seat = "cafe-seat" | "meeting-seat" | "auditorium-seat";
export const SEAT_IDS: readonly Seat[] = ["cafe-seat", "meeting-seat", "auditorium-seat"];
export type Point = { x: number; y: number };
export type StudioWorld = {
  id: string;
  joined: boolean;
  local: Omit<RoomPlayer, "id" | "joinedAt" | "updatedAt">;
  players: RoomPlayer[];
  path: Point[];
  destination: Zone | null;
  pending: Station | null;
  brewStarted: number | null;
  effect: { station: Station; at: number } | null;
};
export const toX = (x: number) => (x - 380) / 32;
export const toZ = (y: number) => (y - 240) / 27;
export const fromFloor = (x: number, z: number): Point => ({ x: x * 32 + 380, y: z * 27 + 240 });
export const CAMPUS = {
  atrium: { name: "Atrium", bounds: [-7, 7, -5, 5], door: [0, 1] },
  commons: { name: "Commons", bounds: [-18, -7, 5, 14], door: [-12.5, 6.8] },
  coffee: { name: "Coffee Shop", bounds: [-6, 6, 5, 14], door: [0, 7] },
  lab: { name: "Project Lab", bounds: [-18, -7, -5, 5], door: [-10, 0] },
  workspace: { name: "Team Workspace", bounds: [7, 18, -5, 5], door: [10, 0] },
  auditorium: { name: "Auditorium", bounds: [-9, 9, -18, -5], door: [0, -7] },
  arcade: { name: "Arcade", bounds: [7, 18, 5, 14], door: [12, 7] },
} as const;
export type Zone = keyof typeof CAMPUS;
export const ROOM_ENTRANCES = Object.fromEntries(Object.entries(CAMPUS).map(([zone, { door: [x, z] }]) => [zone, fromFloor(x, z)])) as Record<Zone, Point>;
export const SPAWN = fromFloor(0, 0);

export function zoneAt(x: number, y: number): Zone {
  const wx = toX(x), wz = toZ(y);
  if (wz < -5) return "auditorium";
  if (wz > 5) return wx < -6.5 ? "commons" : wx > 6.5 ? "arcade" : "coffee";
  return wx < -7 ? "lab" : wx > 7 ? "workspace" : "atrium";
}

// Unit vectors along the ground plane, relative to the orthographic camera.
export const STUDIO_CAMERA = [23, 28, 27] as const;
const cameraLength = Math.hypot(STUDIO_CAMERA[0], STUDIO_CAMERA[2]);
export function screenDirection(right: number, down: number) {
  const [x, , z] = STUDIO_CAMERA;
  return { x: (right * z + down * x) / cameraLength, y: (down * z - right * x) / cameraLength };
}
// The same footprints drive furniture placement and collision; low floor finishes aren't obstacles.
export const FURNITURE = {
  sofa: [-14.5, 10.3, 3.4, 1.4], loungeTable: [-14.5, 12.15, 1.65, .9], loungeChair: [-11.7, 12.3, 1.05, 1.05],
  foodcast: [-15.2, -2.9, 2.5, 1.5], supremo: [-11, -2.9, 2.5, 1.5],
  foodChair: [-15.2, -1.4, .68, .68], supremoChair: [-11, -1.4, .68, .68],
  counter: [-1.2, 12.4, 4.5, 1.3], cafeTable: [2.85, 9, 1.15, 1.15],
  stoolA: [1.6, 9, .65, .65], stoolB: [4.1, 9, .65, .65],
  meeting: [12, -1.8, 2.7, 1.15], meetingA: [11.35, -.62, .65, .65], meetingB: [12.65, -.62, .65, .65],
  meetingC: [11.35, -2.96, .65, .65], meetingD: [12.65, -2.96, .65, .65],
  teamDeskA: [15.5, 1.4, 2.45, 1.4], teamDeskB: [15.5, -2.8, 2.45, 1.4],
  arcade: [13.7, 9.5, 1.75, 1.65], arcadeSeat: [15.25, 11.2, .7, .7],
  plantA: [-17, 12.8, .65, .65], plantB: [16.8, -4.15, .65, .65], plantC: [-4.7, -3.4, .65, .65],
  stage: [0, -15.55, 13.9, 3.7],
} as const;
export const SEATS = Array.from({length: 4}, (_, row) => [-6,-4.8,-3.6,-2.4,2.4,3.6,4.8,6].map(x => [x,-8.9-row*1.4,.78,.72] as const)).flat();
// Partitions open onto the central spine; the same footprints govern collisions.
export const PARTITIONS = [
  [-7,-3.55,.36,2.9,1.7], [-7,3.55,.36,2.9,.9],
  [7,-3.55,.36,2.9,1.7], [7,3.55,.36,2.9,.9],
  [-5.95,-5,6.1,.36,1.5], [5.95,-5,6.1,.36,1.5],
  [-16.15,5,3.7,.36,.83], [-8.85,5,3.7,.36,.83],
  [-4.45,5,3.1,.36,.83], [4.45,5,3.1,.36,.83],
  [8.6,5,3.2,.36,.83], [16.45,5,3.1,.36,.83],
] as const;
export const DOORWAYS: Record<Exclude<Zone, "atrium">, Point> = {
  coffee: fromFloor(0,5), lab: fromFloor(-7,0), workspace: fromFloor(7,0),
  commons: fromFloor(-12.5,5), arcade: fromFloor(12,5), auditorium: fromFloor(0,-5),
};
export const STATIONS = {
  commons: { room: "commons", label: "Wave", at: fromFloor(-14.5,8.8), reach: 2.1 },
  coffee: { room: "coffee", label: "Order coffee", at: fromFloor(-2,10.8), reach: 1.5 },
  "cafe-seat": { room: "coffee", label: "Sit at the café table", at: fromFloor(.66,9), reach: 1.3 },
  foodcast: { room: "lab", label: "Open FOODCAST forecast", at: fromFloor(-15.2,-.45), reach: 1.7 },
  supremo: { room: "lab", label: "Open Supremo Barber booking", at: fromFloor(-11,-.45), reach: 1.7 },
  "meeting-seat": { room: "workspace", label: "Sit at the meeting table", at: fromFloor(11.35,.25), reach: 1.4 },
  workspace: { room: "workspace", label: "Open whiteboard", at: fromFloor(10.4,-3.85), reach: 1.4 },
  "auditorium-seat": { room: "auditorium", label: "Take a seat", at: fromFloor(1.55,-8.9), reach: 1.45 },
  auditorium: { room: "auditorium", label: "Start portfolio demo", at: fromFloor(0,-12.95), reach: 1.55 },
  arcade: { room: "arcade", label: "Play Typing Test", at: fromFloor(13.7,11), reach: 1.7 },
} as const;
export const stationIds = Object.keys(STATIONS) as Station[];
export const BREW_MS = 1250;
export const SEAT_POSES = {
  "cafe-seat": { ...fromFloor(...FURNITURE.stoolA.slice(0,2) as [number,number]), facing: "right" },
  "meeting-seat": { ...fromFloor(FURNITURE.meetingA[0], FURNITURE.meetingA[1]), facing: "up" },
  "auditorium-seat": { ...fromFloor(2.4,-8.9), facing: "up" },
} as const;
export const floorDistance = (a: Point, b: Point) => Math.hypot((a.x-b.x)/32,(a.y-b.y)/27);
export function nearestStation(player: Point): Station | null {
  const room = zoneAt(player.x,player.y);
  let nearest: Station | null = null;
  let best = Infinity;
  for (const id of stationIds) {
    const station = STATIONS[id];
    if (station.room !== room) continue;
    const distance = floorDistance(player, station.at);
    if (distance <= station.reach && distance < best) { best = distance; nearest = id; }
  }
  return nearest;
}
const spans = Object.values(CAMPUS).map(room => room.bounds);
const onFloor = (x: number, z: number) => spans.some(([left,right,back,front]) => x >= left && x <= right && z >= back && z <= front);
const doorwayPosts = Object.entries(DOORWAYS).flatMap(([id, door]) => {
  const side = id === "lab" || id === "workspace";
  return [-1.63, 1.63].map(offset => [toX(door.x) + (side ? 0 : offset), toZ(door.y) + (side ? offset : 0), .15, .15] as const);
});
const obstacles = [...Object.values(FURNITURE), ...PARTITIONS, ...SEATS, ...doorwayPosts];
export function walkable(x: number, y: number) {
  const wx = toX(x), wz = toZ(y);
  return onFloor(wx, wz) && onFloor(wx-.33, wz) && onFloor(wx+.33, wz) &&
    onFloor(wx, wz-.33) && onFloor(wx, wz+.33) && !obstacles.some(([cx, cz, w, d]) =>
      Math.abs(wx - cx) < w / 2 + .29 && Math.abs(wz - cz) < d / 2 + .29);
}

function clearSegment(a: Point, b: Point) {
  const ax = toX(a.x), az = toZ(a.y), dx = toX(b.x)-ax, dz = toZ(b.y)-az;
  for (const [x,z,w,d] of obstacles) {
    let entry = 0, exit = 1;
    for (const [origin, delta, min, max] of [[ax,dx,x-w/2-.29,x+w/2+.29],[az,dz,z-d/2-.29,z+d/2+.29]]) {
      if (!delta) { if (origin <= min || origin >= max) { entry = 1; exit = 0; break; } continue; }
      const t1 = (min-origin)/delta, t2 = (max-origin)/delta;
      entry = Math.max(entry, Math.min(t1,t2));
      exit = Math.min(exit, Math.max(t1,t2));
    }
    if (entry < exit) return false;
  }
  const steps = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 2);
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
