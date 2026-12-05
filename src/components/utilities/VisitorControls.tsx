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
  const [phoneLayout, setPhoneLayout] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const phone = window.matchMedia("(max-width: 700px)");
    const syncPhoneLayout = () => {
      setPhoneLayout(phone.matches);
      if (phone.matches) setOpen(false);
    };
    syncPhoneLayout();
    phone.addEventListener("change", syncPhoneLayout);
    return () => phone.removeEventListener("change", syncPhoneLayout);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (window.matchMedia("(max-width: 700px)").matches) return;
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

  return phoneLayout ? null : (
    <div
      className={`visitor-utilities flex flex-col gap-[3px] ${className}`}

    >
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen(true)}
        className="sidebar-utility flex min-h-11 w-full items-center justify-between gap-3 px-3 py-1.5 text-left text-[13px] tablet:min-h-12 tablet:text-[14px]"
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
