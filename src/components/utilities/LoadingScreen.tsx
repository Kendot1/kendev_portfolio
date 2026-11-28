"use client";

import { useEffect, useState } from "react";

export default function LoadingScreen() {
  const [ready, setReady] = useState(false);
  const [exit, setExit] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function waitForContent() {
      // Wait for fonts
      await document.fonts.ready;

      // Wait for all above-fold images to decode
      const images = [...document.querySelectorAll("img")] as HTMLImageElement[];
      const visible = images.filter(img => {
        const rect = img.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0 && rect.top < window.innerHeight * 1.5;
      });
      await Promise.allSettled(visible.map(img => img.decode().catch(() => {})));

      // Small buffer for layout paint
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));

      if (!cancelled) {
        setReady(true);
        // Let the exit animation play, then unmount
        setTimeout(() => { if (!cancelled) setExit(true); }, 600);
      }
    }

    // Fallback: remove after 5s no matter what
    const fallback = setTimeout(() => {
      if (!cancelled) { setReady(true); setTimeout(() => setExit(true), 600); }
    }, 5000);

    waitForContent();

    return () => { cancelled = true; clearTimeout(fallback); };
  }, []);

  if (exit) return null;

  return (
    <div
      className="loading-screen"
      data-ready={ready}
      aria-hidden={ready}
      role="status"
      aria-label="Loading portfolio"
    >
      <div className="loading-content">
        <div className="loading-logo" aria-hidden="true">
          <span className="loading-letter">K</span>
          <span className="loading-letter">B</span>
        </div>
        <div className="loading-bar" aria-hidden="true">
          <div className="loading-fill" />
        </div>
      </div>
      <span className="sr-only">{ready ? "Content loaded" : "Loading portfolio content"}</span>
    </div>
  );
}
