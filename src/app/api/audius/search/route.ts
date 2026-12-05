import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  if (!query || query.length > 100) return NextResponse.json({ error: "Enter a search of up to 100 characters." }, { status: 400 });
  try {
    const url = new URL("https://api.audius.co/v1/tracks/search");
    url.search = new URLSearchParams({ query, limit: "20" }).toString();
    const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error("Audius search failed");
    const data = await response.json();
    type Artwork = { "150x150"?: string; "480x480"?: string };
    type Track = { id: string; title: string; duration: number; artwork?: Artwork | null; user?: { name?: string; profile_picture?: Artwork | null }; access?: { stream?: boolean }; is_streamable?: boolean };
    const imageUrl = (image?: Artwork | null) => {
      const url = image?.["480x480"] || image?.["150x150"];
      return typeof url === "string" && url.startsWith("https://") ? url : null;
    };
    const tracks = (data.data as Track[]).filter(track => /^[a-zA-Z0-9]+$/.test(track.id) && track.access?.stream !== false && track.is_streamable !== false).map(track => ({ id: track.id, name: track.title, artist: track.user?.name || "Unknown artist", duration: track.duration, image: imageUrl(track.artwork) || imageUrl(track.user?.profile_picture) }));
    return NextResponse.json({ tracks });
  } catch {
    return NextResponse.json({ error: "Audius search is unavailable. Try again." }, { status: 502 });
  }
}
