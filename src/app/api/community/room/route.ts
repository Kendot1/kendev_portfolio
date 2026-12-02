import { NextResponse } from "next/server";
import { avatarId } from "@/lib/studio-avatars";
import { publishPlayer, removePlayer, roomSnapshot } from "./room-data";
import { SEAT_IDS, SEAT_POSES, type Seat } from "@/components/community/studio-world";
export type RoomPlayer = {
  id: string; nickname: string; outfitId: string; x: number; y: number;
  facing: "down" | "up" | "left" | "right";
  isWalking: boolean; isWaving: boolean; seat: Seat | null; hasCoffee: boolean;
  joinedAt: number; updatedAt: number;
};

const offline = () => NextResponse.json({ players: [], count: null, unavailable: true }, { status: 503 });
export async function GET() {
  const state = await roomSnapshot();
  return state ? NextResponse.json(state, { headers: { "Cache-Control": "no-store" } }) : offline();
}
export async function POST(request: Request) {
  let body;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid payload" }, { status: 400 }); }
  if (typeof body?.id !== "string" || !/^[a-zA-Z0-9_-]{1,128}$/.test(body.id)) return NextResponse.json({ error: "Invalid player ID" }, { status: 400 });
  if (body.action === "leave") return await removePlayer(body.id) ? NextResponse.json({ left: true }) : offline();
  const now = Date.now();
  const bound = (value: unknown, min: number, max: number, fallback: number) => typeof value === "number" && Number.isFinite(value) ? Math.max(min, Math.min(max, value)) : fallback;
  const seat = SEAT_IDS.find(id => id === body.seat) ?? null;
  const player: RoomPlayer = {
    id: body.id, nickname: (typeof body.nickname === "string" ? body.nickname.replace(/[^a-zA-Z0-9 _-]/g, "").trim().slice(0,16) : "") || "Visitor",
    outfitId: avatarId(body.outfitId),
    x: seat ? SEAT_POSES[seat].x : bound(body.x,-196,956,380),
    y: seat ? SEAT_POSES[seat].y : bound(body.y,-246,618,267),
    facing: seat ? SEAT_POSES[seat].facing : ["up","down","left","right"].includes(body.facing) ? body.facing : "down",
    isWalking: !seat && body.isWalking === true, isWaving: body.isWaving === true,
    seat, hasCoffee: body.hasCoffee === true, joinedAt: now, updatedAt: now,
  };
  const state = await publishPlayer(player);
  return state ? NextResponse.json(state) : offline();
}
