"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { FiAward } from "react-icons/fi";

const TypingModal = dynamic(() => import("./TypingModal"), {
  ssr: false,
});

interface VisitorControlsProps {
  className?: string;
}

export default function VisitorControls({ className = "" }: VisitorControlsProps) {
  // Leaderboard modal
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const leaderboardButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!e.defaultPrevented && !e.repeat && e.altKey && !e.ctrlKey && !e.metaKey && e.code === "KeyJ") {
        e.preventDefault();
        setLeaderboardOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <div
      className={`visitor-utilities flex flex-col gap-[3px] ${className}`}
      aria-label="Visitor leaderboard"
    >
      {/* Flat Leaderboard action row matching Resume and Terminal */}
      <button
        ref={leaderboardButtonRef}
        type="button"
        onClick={() => setLeaderboardOpen(true)}
        className="flex min-h-11 w-full items-center justify-between gap-2.5 border-0 bg-transparent px-2 py-1.5 text-left text-[12px] text-ink hover:underline focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-2 tablet:min-h-12 tablet:justify-between tablet:gap-3 tablet:rounded-none tablet:p-2 tablet:text-[14px]"
        aria-label="Open Leaderboard"
        aria-haspopup="dialog"
      >
        <span className="flex items-center gap-2.5 tablet:gap-3 whitespace-nowrap">
          <FiAward
            className="size-[15px] shrink-0 text-ink tablet:size-4"
            aria-hidden="true"
          />
          <span className="whitespace-nowrap">Leaderboard</span>
        </span>

        <span className="font-mono text-[10px] text-muted rounded border border-line/80 px-1 py-0.5 bg-active-surface/40 shrink-0">
          Alt+J
        </span>
      </button>

      {/* Leaderboard View (Loaded dynamically on demand) */}
      {leaderboardOpen && (
        <TypingModal
          isOpen={leaderboardOpen}
          onClose={() => {
            setLeaderboardOpen(false);
            setTimeout(() => {
              leaderboardButtonRef.current?.focus();
            }, 50);
          }}
          triggerRef={leaderboardButtonRef}
        />
      )}
    </div>
  );
}
