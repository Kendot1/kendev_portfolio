import Image from "next/image";

export const STUDIO_AVATARS = [
  { id: "explorer", name: "Explorer", description: "Goggles and a utility vest" },
  { id: "robot", name: "Robot", description: "Antenna and a square visor" },
  { id: "coder", name: "Coder", description: "Square glasses and a hoodie" },
  { id: "astronaut", name: "Astronaut", description: "Round helmet and a pressure suit" },
  { id: "botanist", name: "Botanist", description: "Leaf hat and overalls" },
  { id: "arcade", name: "Arcade Fan", description: "Headphones and a dark jacket" },
] as const;
export type AvatarId = typeof STUDIO_AVATARS[number]["id"];
export const AVATAR_KEY = "kenneth_portfolio_outfit";
export const AVATAR_EVENT = "portfolio-avatar-change";
export function avatarId(id: unknown): AvatarId {
  return STUDIO_AVATARS.find(avatar => avatar.id === id)?.id ?? "explorer";
}
export function readAvatar(): AvatarId {
  try { return avatarId(localStorage.getItem(AVATAR_KEY)); } catch { return "explorer"; }
}
export function saveAvatar(id: AvatarId) {
  try { localStorage.setItem(AVATAR_KEY, id); } catch { /* Storage can be disabled. */ }
  window.dispatchEvent(new CustomEvent(AVATAR_EVENT, { detail: id }));
}

export function AvatarPortrait({ id, className }: { id: string; className?: string }) {
  return <Image src={`/community/avatars/portrait/${avatarId(id)}.webp`} width={128} height={128} alt="" className={className} unoptimized />;
}
