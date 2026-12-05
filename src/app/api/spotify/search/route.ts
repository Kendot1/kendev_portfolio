import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  if (!query || query.length > 100) return NextResponse.json({ error: "Enter a search of up to 100 characters." }, { status: 400 });
  const id = process.env.SPOTIFY_CLIENT_ID;
  const secret = process.env.SPOTIFY_CLIENT_SECRET;
  if (!id || !secret) return NextResponse.json({ error: "Spotify search is not configured." }, { status: 503 });
  try {
    const tokenResponse = await fetch("https://accounts.spotify.com/api/token", { method: "POST", headers: { Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`, "Content-Type": "application/x-www-form-urlencoded" }, body: "grant_type=client_credentials", cache: "no-store", signal: AbortSignal.timeout(8000) });
    if (!tokenResponse.ok) return NextResponse.json({ error: "Spotify authentication is unavailable." }, { status: 502 });
    const { access_token } = await tokenResponse.json();
    const url = new URL("https://api.spotify.com/v1/search");
    url.search = new URLSearchParams({ q: query, type: "track", limit: "10", market: "PH" }).toString();
    const response = await fetch(url, { headers: { Authorization: `Bearer ${access_token}` }, cache: "no-store", signal: AbortSignal.timeout(8000) });
    if (response.status === 429) return NextResponse.json({ error: "Spotify is rate limiting requests. Try again later." }, { status: 429 });
    if (!response.ok) return NextResponse.json({ error: "Spotify search is unavailable." }, { status: 502 });
    const data = await response.json();
    const tracks = (data.tracks?.items ?? []).filter((track: { id?: string }) => /^[a-zA-Z0-9]{22}$/.test(track.id ?? "")).map((track: { id: string; name: string; artists: { name: string }[]; album: { images: { url: string }[] }; duration_ms: number }) => ({ id: track.id, name: track.name, artist: track.artists.map(artist => artist.name).join(", "), duration: track.duration_ms, image: track.album.images.find(image => /^https:\/\/i\.scdn\.co\//.test(image.url))?.url ?? null }));
    return NextResponse.json({ tracks }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Spotify search is unavailable. Try again." }, { status: 502 });
  }
}
