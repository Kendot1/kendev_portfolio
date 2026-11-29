"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { FiEdit3 } from "react-icons/fi";

const TypingModal = dynamic(() => import("./TypingModal"), {
  ssr: false,
});

interface VisitorControlsProps {
  className?: string;
}

export default function VisitorControls({ className = "" }: VisitorControlsProps) {
  // Typing modal
  const [typingOpen, setTypingOpen] = useState(false);
  const typingButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && (e.key === "j" || e.key === "J")) {
        e.preventDefault();
        setTypingOpen((prev) => !prev);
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
      aria-label="Visitor typing test"
    >
      {/* Flat Typing test action row matching Resume and Terminal */}
      <button
        ref={typingButtonRef}
        type="button"
        onClick={() => setTypingOpen(true)}
        className="flex min-h-11 w-full items-center justify-between gap-2.5 border-0 bg-transparent px-2 py-1.5 text-left text-[12px] text-ink hover:underline focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-2 tablet:min-h-12 tablet:justify-between tablet:gap-3 tablet:rounded-none tablet:p-2 tablet:text-[14px]"
        aria-label="Open Typing test"
        aria-haspopup="dialog"
      >
        <span className="flex items-center gap-2.5 tablet:gap-3 whitespace-nowrap">
          <FiEdit3
            className="size-[15px] shrink-0 text-ink tablet:size-4"
            aria-hidden="true"
          />
          <span className="whitespace-nowrap">Typing test</span>
        </span>

        <span className="font-mono text-[10px] text-muted rounded border border-line/80 px-1 py-0.5 bg-active-surface/40 shrink-0">
          Alt+J
        </span>
      </button>

      {/* Typing Modal (Loaded dynamically on demand) */}
      {typingOpen && (
        <TypingModal
          isOpen={typingOpen}
          onClose={() => {
            setTypingOpen(false);
            setTimeout(() => {
              typingButtonRef.current?.focus();
            }, 50);
          }}
          triggerRef={typingButtonRef}
        />
      )}
    </div>
  );
}
