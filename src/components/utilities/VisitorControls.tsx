"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { BsKeyboard } from "react-icons/bs";

const TypingModal = dynamic(() => import("./TypingModal"), {
  ssr: false,
});

interface VisitorControlsProps {
  className?: string;
}

export default function VisitorControls({ className = "" }: VisitorControlsProps) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const dialog = document.querySelector("dialog[open]");
      if (dialog && (!open || !dialog.matches("[data-typing-dialog]"))) return;
      if (e.target instanceof Element && e.target.closest("input:not([data-typing-input]), textarea, select, [contenteditable]")) return;
      if (!e.defaultPrevented && !e.repeat && e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.code === "KeyJ") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div
      className={`visitor-utilities flex flex-col gap-[3px] ${className}`}

    >
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen(true)}
        className="flex min-h-11 w-full items-center justify-between gap-2.5 border-0 bg-transparent px-2 py-1.5 text-left text-[12px] text-ink hover:underline focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-2 tablet:min-h-12 tablet:justify-between tablet:gap-3 tablet:rounded-none tablet:p-2 tablet:text-[14px]"
        aria-keyshortcuts="Alt+J"
        aria-haspopup="dialog"
      >
        <span className="flex items-center gap-2.5 tablet:gap-3 whitespace-nowrap">
          <BsKeyboard
            className="size-[15px] shrink-0 text-ink tablet:size-4"
            aria-hidden="true"
          />
          <span>Typing Test</span>
        </span>

        <kbd aria-hidden="true" className="font-mono text-[10px] text-muted rounded border border-line/80 px-1 py-0.5 bg-active-surface/40 shrink-0">Alt+J</kbd>
      </button>

      {open && (
        <TypingModal
          isOpen
          onClose={() => setOpen(false)}
          triggerRef={trigger}
        />
      )}
    </div>
  );
}
