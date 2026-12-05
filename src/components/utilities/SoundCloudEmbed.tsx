"use client";

import { useEffect, useRef } from "react";

type Widget = { bind(event: string, callback: () => void): void; unbind(event: string): void; play(): void };
type WidgetFactory = { (frame: HTMLIFrameElement): Widget; Events: { READY: string; PLAY: string; PAUSE: string; FINISH: string; ERROR: string } };
type SoundCloudWindow = Window & { SC?: { Widget: WidgetFactory } };
let scriptPromise: Promise<void> | undefined;

function loadWidget() {
  return scriptPromise ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://w.soundcloud.com/player/api.js";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("SoundCloud unavailable"));
    document.head.append(script);
  });
}

export default function SoundCloudEmbed({ url, name, autoplay, onPlayback }: { url: string; name: string; autoplay: boolean; onPlayback: (playing: boolean) => void }) {
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    let disposed = false;
    let widget: Widget | undefined;
    let events: WidgetFactory["Events"] | undefined;
    loadWidget().then(() => {
      const factory = (window as SoundCloudWindow).SC?.Widget;
      if (disposed || !factory || !frame.current) return;
      widget = factory(frame.current);
      events = factory.Events;
      widget.bind(events.READY, () => { if (!disposed && autoplay) widget?.play(); });
      widget.bind(events.PLAY, () => { if (!disposed) onPlayback(true); });
      for (const event of [events.PAUSE, events.FINISH, events.ERROR]) widget.bind(event, () => { if (!disposed) onPlayback(false); });
    }).catch(() => { if (!disposed) onPlayback(false); });
    return () => {
      disposed = true;
      if (widget && events) for (const event of [events.READY, events.PLAY, events.PAUSE, events.FINISH, events.ERROR]) widget.unbind(event);
    };
  }, [autoplay, onPlayback, url]);
  return <iframe ref={frame} title={`SoundCloud player: ${name}`} width="100%" height="166" allow="autoplay" src={`https://w.soundcloud.com/player/?url=${encodeURIComponent(url)}&auto_play=false&color=%23777777`} />;
}
