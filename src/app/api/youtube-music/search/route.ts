import { NextRequest, NextResponse } from "next/server";
import YTMusic, { RequestError } from "ytmusic-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

let musicPromise: Promise<YTMusic> | undefined;

function getMusic() {
  if (!musicPromise) {
    musicPromise = new YTMusic().initialize({ GL: "PH", HL: "en", timeout: 8000, retry: { retries: 0 } }).catch(error => {
      musicPromise = undefined;
      throw error;
    });
  }
  return musicPromise;
}

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  if (!query || query.length > 100) return NextResponse.json({ error: "Enter a search of up to 100 characters." }, { status: 400 });
  try {
    const music = await getMusic();
    const songs = await music.searchSongs(query);
    const tracks = songs.filter(song => /^[\w-]{11}$/.test(song.videoId)).slice(0, 10).map(song => ({
      id: song.videoId,
      name: song.name,
      artist: song.artists.map(artist => artist.name).join(", "),
      duration: (song.duration ?? 0) * 1000,
      image: song.thumbnails.find(image => image.width >= 120 && /^https:\/\/[^/]+\.googleusercontent\.com\//.test(image.url))?.url ?? null,
    }));
    return NextResponse.json({ tracks }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof RequestError) console.error("YouTube Music search failed", { status: error.status, reason: error.reason, endpoint: error.endpoint });
    else console.error("YouTube Music search failed", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json({ error: "YouTube Music search is unavailable. Try again later." }, { status: 502 });
  }
}
