"use client";

import { useEffect, useRef } from "react";
import styles from "./PixelInteractions.module.css";

const controls = 'a[href], button:not(:disabled), summary, [role="button"], [role="tab"], input:not(:disabled), select:not(:disabled)';

export default function PixelInteractions() {
  const layerRef = useRef<HTMLDivElement>(null);
  const bracketRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    const bracket = bracketRef.current;
    if (!layer || !bracket) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lastTrail = 0;
    let hovered: Element | null = null;

    const hideBracket = () => { bracket.hidden = true; hovered = null; };
    const updateBracket = () => {
      if (!hovered || motion.matches) return hideBracket();
      const rect = hovered.getBoundingClientRect();
      if (!rect.width || !rect.height) return hideBracket();
      Object.assign(bracket.style, { left: `${rect.left - 4}px`, top: `${rect.top - 4}px`, width: `${rect.width + 8}px`, height: `${rect.height + 8}px` });
      bracket.hidden = false;
    };
    const pixel = (x: number, y: number, dx: number, dy: number, size: number, kind: string) => {
      const node = document.createElement("span");
      node.className = kind;
      Object.assign(node.style, { left: `${x}px`, top: `${y}px`, width: `${size}px`, height: `${size}px`, "--dx": `${dx}px`, "--dy": `${dy}px` });
      layer.appendChild(node);
      node.addEventListener("animationend", () => node.remove(), { once: true });
      while (layer.childElementCount > 100) layer.firstElementChild?.remove();
    };
    const move = (event: PointerEvent) => {
      if (motion.matches || event.pointerType !== "mouse") return;
      if (performance.now() - lastTrail < 45) return;
      lastTrail = performance.now();
      pixel(event.clientX, event.clientY, (Math.random() - 0.5) * 12, 10 + Math.random() * 10, 3, styles.trail);
    };
    const over = (event: PointerEvent) => {
      if (motion.matches || event.pointerType !== "mouse") return;
      hovered = event.target instanceof Element ? event.target.closest(controls) : null;
      updateBracket();
    };
    const click = (event: MouseEvent) => {
      if (motion.matches || !(event.target instanceof Element)) return;
      const control = event.target.closest(controls);
      const rect = control?.getBoundingClientRect();
      const x = event.detail === 0 && rect ? rect.left + rect.width / 2 : event.clientX;
      const y = event.detail === 0 && rect ? rect.top + rect.height / 2 : event.clientY;
      const poke = control?.getAttribute("aria-label")?.startsWith("Poke Kenneth") ?? false;
      const count = poke ? 20 : 9;
      for (let i = 0; i < count; i++) {
        const angle = 2 * Math.PI * i / count;
        const distance = (poke ? 45 : 25) + Math.random() * (poke ? 24 : 12);
        pixel(x, y, Math.cos(angle) * distance, Math.sin(angle) * distance, poke ? 5 : 4, styles.burst);
      }
    };
    const preferenceChanged = () => { if (motion.matches) { layer.replaceChildren(); hideBracket(); } };
    document.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerover", over, { passive: true });
    document.addEventListener("click", click, { passive: true });
    window.addEventListener("scroll", hideBracket, true);
    window.addEventListener("resize", hideBracket);
    motion.addEventListener("change", preferenceChanged);
    return () => {
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerover", over);
      document.removeEventListener("click", click);
      window.removeEventListener("scroll", hideBracket, true);
      window.removeEventListener("resize", hideBracket);
      motion.removeEventListener("change", preferenceChanged);
      layer.replaceChildren();
    };
  }, []);

  return <><div ref={layerRef} className={styles.layer} aria-hidden="true" /><div ref={bracketRef} className={styles.bracket} hidden aria-hidden="true" /></>;
}
