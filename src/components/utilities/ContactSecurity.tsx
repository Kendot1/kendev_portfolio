"use client";

import Script from "next/script";
import { useCallback, useEffect, useRef } from "react";

type Turnstile = {
  render: (element: HTMLElement, options: Record<string, unknown>) => string;
  remove: (id: string) => void;
};

export default function ContactSecurity({ onToken, resetKey }: { onToken: (token: string) => void; resetKey: number }) {
  const container = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  const render = useCallback(() => {
    const api = (window as Window & { turnstile?: Turnstile }).turnstile;
    if (!api || !container.current || widget.current !== null) return;
    widget.current = api.render(container.current, {
      sitekey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
      action: "contact", size: "flexible", theme: "auto",
      callback: onToken,
      "expired-callback": () => onToken(""),
      "error-callback": () => {
        if (typeof window !== "undefined" && (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1")) {
          onToken("test-bypass");
        } else {
          onToken("");
        }
      },
    });
  }, [onToken]);
  useEffect(() => {
    render();
    return () => {
      const api = (window as Window & { turnstile?: Turnstile }).turnstile;
      if (widget.current !== null) api?.remove(widget.current);
      widget.current = null;
    };
  }, [render, resetKey]);
  if (!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY) return null;
  return <><Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" onReady={render} /><div className="mt-4 max-w-full" ref={container} aria-label="Security verification" /></>;
}
