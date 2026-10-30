"use client";

import { useEffect, useRef } from "react";
import portrait from "../../../public/Kenneth.png";

export default function ProfileAnimation() {
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const track = document.querySelector<HTMLAudioElement>("audio[data-portfolio-music]");
    const sync = () => {
      if (track && !track.paused) void video.current?.play().catch(() => {});
      else video.current?.pause();
    };
    track?.addEventListener("play", sync);
    track?.addEventListener("pause", sync);
    sync();
    return () => {
      track?.removeEventListener("play", sync);
      track?.removeEventListener("pause", sync);
    };
  }, []);

  return <video ref={video} className="pointer-events-none aspect-[413/531] w-full select-none bg-transparent object-cover" src="/avatar/daddys-home-transparent-smooth.webm" poster={portrait.src} width={413} height={531} muted loop playsInline controls={false} disablePictureInPicture disableRemotePlayback controlsList="nodownload nofullscreen noremoteplayback" tabIndex={-1} preload="auto" aria-label="Animated portrait of Kenneth Bitun" />;
}
