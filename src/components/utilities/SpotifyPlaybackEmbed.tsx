"use client";

import { useEffect, useRef, useState } from "react";

type PlaybackUpdate = { isPaused?: boolean; isBuffering?: boolean; position?: number; duration?: number };
type Controller = {
  addListener(event: "ready", listener: () => void): void;
  addListener(event: "playback_update", listener: (event: { data?: PlaybackUpdate }) => void): void;
  play(): void;
  destroy(): void;
};
type SpotifyApi = {
  createController(target: HTMLElement, options: { uri: string; height: number }, ready: (controller: Controller) => void): void;
};

let spotifyApi: Promise<SpotifyApi> | undefined;
function loadSpotifyApi() {
  return spotifyApi ??= new Promise<SpotifyApi>((resolve, reject) => {
    const spotifyWindow = window as Window & { onSpotifyIframeApiReady?: (api: SpotifyApi) => void };
    const script = document.createElement("script");
    const timeout = window.setTimeout(reject, 5000);
    spotifyWindow.onSpotifyIframeApiReady = api => { clearTimeout(timeout); resolve(api); };
    script.src = "https://open.spotify.com/embed/iframe-api/v1";
    script.async = true;
    script.onerror = () => { clearTimeout(timeout); reject(); };
    document.head.append(script);
  });
}

export default function SpotifyPlaybackEmbed({ id, name, onPlayback, autoplay }: { id: string; name: string; onPlayback: (active: boolean) => void; autoplay: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);
  const title = `Spotify player: ${name}`;

  useEffect(() => {
    const container = host.current;
    if (!container) return;
    let disposed = false;
    let controller: Controller | undefined;
    loadSpotifyApi().then(api => {
      if (disposed) return;
      const target = document.createElement("div");
      container.append(target);
      api.createController(target, { uri: `spotify:track:${id}`, height: 152 }, embed => {
        if (disposed) { embed.destroy(); return; }
        controller = embed;
        container.querySelector("iframe")?.setAttribute("title", title);
        if (autoplay) embed.addListener("ready", () => { if (!disposed) embed.play(); });
        embed.addListener("playback_update", ({ data }) => {
          if (disposed) return;
          const ended = typeof data?.duration === "number" && data.duration > 0 && (data.position ?? 0) >= data.duration;
          onPlayback(data?.isPaused === false && data.isBuffering === false && !ended);
        });
      });
    }).catch(() => {
      if (!disposed) setFallback(true);
    });
    return () => { disposed = true; controller?.destroy(); container.replaceChildren(); };
  }, [id, onPlayback, title, autoplay]);

  return fallback ? <iframe title={title} src={`https://open.spotify.com/embed/track/${id}`} width="100%" height="152" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" />
    : <div ref={host} style={{ minHeight: 152 }} />;
}
