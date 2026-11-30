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
  const kind = avatarId(id);
  return <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
    <ellipse cx="50" cy="89" rx="33" ry="6" fill="#808080" opacity=".2" />
    <path d="M20 87v-9q0-18 30-18t30 18v9z" fill={kind === "astronaut" ? "#dadada" : kind === "robot" ? "#8f8f8f" : "#555"} stroke="#424242" strokeWidth="2" />
    {kind === "astronaut" ? <><circle cx="50" cy="43" r="30" fill="#ededed" stroke="#666" strokeWidth="2"/><rect x="28" y="34" width="44" height="25" rx="11" fill="#404040"/><path d="M35 41h18" stroke="#aaa" strokeWidth="3" strokeLinecap="round"/></> : <>
      <rect x="25" y="21" width="50" height="47" rx={kind === "robot" ? 7 : 20} fill={kind === "robot" ? "#ababab" : "#d8d8d8"} stroke="#444" strokeWidth="2" />
      {kind === "robot" ? <><path d="M50 21V9" stroke="#444" strokeWidth="4"/><circle cx="50" cy="8" r="5" fill="#555"/><rect x="31" y="34" width="38" height="18" rx="4" fill="#414141"/><path d="M39 43h5m12 0h5" stroke="#eee" strokeWidth="3"/></> : <>
        <path d="M40 45h1m18 0h1m-16 11q6 4 12 0" stroke="#252525" strokeWidth="2.6" strokeLinecap="round" fill="none"/>
        {kind === "explorer" && <><path d="M23 33h54" stroke="#555" strokeWidth="6"/><circle cx="38" cy="33" r="10" fill="#454545" stroke="#aaa" strokeWidth="3"/><circle cx="62" cy="33" r="10" fill="#454545" stroke="#aaa" strokeWidth="3"/></>}
        {kind === "coder" && <><path d="M26 39q-4-22 24-22 22 0 25 15l-17-5-16 7z" fill="#555"/><path d="M30 39h16v13H30zm24 0h16v13H54zm-8 5h8" fill="none" stroke="#333" strokeWidth="3"/></>}
        {kind === "botanist" && <><path d="M19 34q8-24 25-16Q52 5 80 9q-9 22-27 23z" fill="#6e6e6e" stroke="#414141" strokeWidth="2"/><path d="M45 25l24-11M35 69v17m30-17v17" stroke="#999" strokeWidth="4"/></>}
        {kind === "arcade" && <><path d="M21 46V35a29 29 0 0158 0v11" fill="none" stroke="#555" strokeWidth="6"/><rect x="16" y="36" width="13" height="22" rx="5" fill="#444"/><rect x="71" y="36" width="13" height="22" rx="5" fill="#444"/></>}
      </>}
    </>}
  </svg>;
}
