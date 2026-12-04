"use client";

import { useEffect, useRef, useState } from "react";
import { FiVolume2, FiVolumeX } from "react-icons/fi";

export default function MusicPlayer() {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const track = audio.current;
    if (!track) return;
    track.volume = 0.65;
    return () => track.pause();
  }, []);

  async function toggle() {
    const track = audio.current;
    if (!track) return;
    if (!track.paused) track.pause();
    else {
      try {
        await track.play();
        setFailed(false);
      } catch {
        setFailed(true);
      }
    }
  }

  return (
    <>
      <audio ref={audio} data-portfolio-music src="/song/DaddysHome.mp3" loop preload="metadata" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => { setPlaying(false); setFailed(true); }} />
      <button type="button" className="sidebar-utility flex min-h-11 w-full items-center gap-2 px-3 text-left text-sm" data-sound-control onClick={toggle} aria-label={playing ? "Mute music" : "Unmute music"} title={failed ? "Playback unavailable. Try again." : playing ? "Mute music" : "Unmute music"}>
              {playing ? <FiVolume2 className="size-4" aria-hidden="true" /> : <FiVolumeX className="size-4" aria-hidden="true" />}
              <span>{playing ? "Mute music" : "Unmute music"}</span>
      </button>
    </>
  );
}
