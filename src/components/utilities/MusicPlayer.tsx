"use client";

import { useEffect, useRef, useState } from "react";
import { FiVolume2, FiVolumeX } from "react-icons/fi";
import { preferenceControl } from "@/lib/styles";

export default function MusicPlayer() {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const track = audio.current;
    if (!track) return;
    track.volume = 0.65;
    void track.play().catch(() => {
      // Browsers may require a gesture before audible playback.
    });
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
      <audio ref={audio} data-portfolio-music src="/song/DaddysHome.mp3" autoPlay loop preload="metadata" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => { setPlaying(false); setFailed(true); }} />
      <button type="button" className={preferenceControl} data-sound-control onClick={toggle} aria-label={playing ? "Mute music" : "Play music"} aria-pressed={playing} title={failed ? "Playback unavailable. Try again." : playing ? "Mute music" : "Play music"}>
        {playing ? <FiVolume2 aria-hidden="true" /> : <FiVolumeX aria-hidden="true" />}
      </button>
    </>
  );
}
