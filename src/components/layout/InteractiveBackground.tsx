"use client";

import { useEffect, useRef } from "react";

type Cell = { x: number; y: number; seed: number; heat: number; touched: number };
const SPACING = 18;
const RADIUS = 100;
const FADE_MS = 1400;
const CONTROLS = "a,button,input,textarea,select,summary,dialog,.site-header";

export default function InteractiveBackground() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const surface = canvas.current;
    const ctx = surface?.getContext("2d", { willReadFrequently: true });
    if (!surface || !ctx) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const fine = matchMedia("(hover: hover) and (pointer: fine)");
    const scheme = matchMedia("(prefers-color-scheme: dark)");
    let cells: Cell[] = [];
    let width = 0, height = 0, left = 0, top = 0, frame = 0, columns = 0;
    let ink = "", accent = "";
    let last: { x: number; y: number } | null = null;
    function schedule() { if (!frame && !document.hidden) frame = requestAnimationFrame(paint); }
    function paint(now: number) {
      frame = 0;
      ctx!.clearRect(0, 0, width, height);
      let active = false;
      for (const cell of cells) {
        const age = now - cell.touched;
        const heat = age < FADE_MS ? cell.heat * Math.pow(1 - age / FADE_MS, 2) : 0;
        ctx!.fillStyle = ink;
        ctx!.beginPath(); ctx!.arc(cell.x, cell.y, 0.65, 0, Math.PI * 2); ctx!.fill();
        if (heat < 0.002) continue;
        active = true;
        // Fixed centers: interpolate polygon outlines rather than scattering particles.
        const phase = (age / 360 + cell.seed) % 3;
        const shape = Math.floor(phase);
        const blend = phase - shape;
        const ease = blend * blend * (3 - 2 * blend);
        const size = 1 + 3.2 * Math.sqrt(heat);
        ctx!.fillStyle = accent; ctx!.globalAlpha = heat * 0.8;
        ctx!.beginPath();
        for (let i = 0; i < 24; i++) {
          const angle = i / 24 * Math.PI * 2 - Math.PI / 2;
          function radius(kind: number) {
            if (kind === 0) return 1;
            const sides = kind === 1 ? 3 : 4;
            const sector = Math.PI * 2 / sides;
            const local = ((angle + Math.PI / 2 + sector / 2) % sector + sector) % sector - sector / 2;
            return Math.cos(Math.PI / sides) / Math.cos(local);
          }
          const distance = (radius(shape) * (1 - ease) + radius((shape + 1) % 3) * ease) * size;
          const x = cell.x + Math.cos(angle) * distance, y = cell.y + Math.sin(angle) * distance;
          if (!i) ctx!.moveTo(x, y); else ctx!.lineTo(x, y);
        }
        ctx!.closePath(); ctx!.fill(); ctx!.globalAlpha = 1;
      }
      if (active) schedule();
    }
    function resize() {
      cancelAnimationFrame(frame); frame = 0; last = null;
      const rect = surface!.getBoundingClientRect(); width = Math.round(rect.width); height = Math.round(rect.height); left = rect.left; top = rect.top;
      if (!width || !height) return;
      const ratio = Math.min(devicePixelRatio || 1, 2);
      surface!.width = Math.round(width * ratio); surface!.height = Math.round(height * ratio); ctx!.setTransform(ratio, 0, 0, ratio, 0, 0);
      const dark = document.documentElement.dataset.theme === "dark" || (!document.documentElement.dataset.theme && scheme.matches);
      ink = dark ? "rgba(168,178,181,.22)" : "rgba(93,105,110,.22)";
      // Resolve the existing brand token through computed color (Canvas cannot parse light-dark()).
      accent = getComputedStyle(surface!).color;
      cells = []; columns = Math.ceil((width - SPACING / 2) / SPACING);
      for (let y = 9, row = 0; y < height; y += SPACING, row++) for (let x = 9, col = 0; x < width; x += SPACING, col++) cells.push({ x, y, seed: (row * 7 + col * 11) % 3, heat: 0, touched: -FADE_MS });
      schedule();
    }
    function brush(x: number, y: number, now: number) {
      const from = last ?? { x, y };
      const dx = x - from.x, dy = y - from.y;
      const length = dx * dx + dy * dy;
      const minCol = Math.max(0, Math.floor((Math.min(from.x, x) - RADIUS) / SPACING));
      const maxCol = Math.min(columns - 1, Math.ceil((Math.max(from.x, x) + RADIUS) / SPACING));
      const minRow = Math.max(0, Math.floor((Math.min(from.y, y) - RADIUS) / SPACING));
      const maxRow = Math.min(Math.ceil(height / SPACING) - 1, Math.ceil((Math.max(from.y, y) + RADIUS) / SPACING));
      for (let row = minRow; row <= maxRow; row++) for (let col = minCol; col <= maxCol; col++) {
        const cell = cells[row * columns + col]; if (!cell) continue;
        const t = length ? Math.max(0, Math.min(1, ((cell.x - from.x) * dx + (cell.y - from.y) * dy) / length)) : 0;
        const distance = Math.hypot(cell.x - from.x - t * dx, cell.y - from.y - t * dy);
        if (distance >= RADIUS) continue;
        const current = cell.heat * Math.max(0, 1 - (now - cell.touched) / FADE_MS) ** 2;
        cell.heat = Math.max(current, (1 - distance / RADIUS) ** 1.3); cell.touched = now;
      }
    }
    function move(event: PointerEvent) {
      if (reduced.matches || !fine.matches || event.pointerType !== "mouse" || document.hidden) return;
      const x = event.clientX - left, y = event.clientY - top;
      if (x < 0 || y < 0 || x >= width || y >= height || document.querySelector("dialog[open]") || document.getSelection()?.toString() || (event.target instanceof Element && event.target.closest(CONTROLS))) { last = null; return; }
      brush(x, y, performance.now()); last = { x, y }; schedule();
    }
    function clearPointer() { last = null; }
    function leave(event: PointerEvent) { if (!event.relatedTarget) clearPointer(); }
    function visibility() { if (document.hidden) { cancelAnimationFrame(frame); frame = 0; last = null; } else resize(); }
    const observer = new ResizeObserver(resize); observer.observe(surface);
    const theme = new MutationObserver(resize); theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    document.addEventListener("pointermove", move, { passive: true }); document.addEventListener("pointerout", leave, { passive: true });
    window.addEventListener("blur", clearPointer); window.addEventListener("scroll", clearPointer, { passive: true }); document.addEventListener("visibilitychange", visibility);
    reduced.addEventListener("change", resize); fine.addEventListener("change", resize); scheme.addEventListener("change", resize);
    return () => {
      cancelAnimationFrame(frame); observer.disconnect(); theme.disconnect();
      document.removeEventListener("pointermove", move); document.removeEventListener("pointerout", leave); window.removeEventListener("blur", clearPointer); window.removeEventListener("scroll", clearPointer); document.removeEventListener("visibilitychange", visibility);
      reduced.removeEventListener("change", resize); fine.removeEventListener("change", resize); scheme.removeEventListener("change", resize);
    };
  }, []);
  return <canvas ref={canvas} className="pointer-events-none fixed inset-y-0 right-0 left-[var(--rail)] -z-10 h-full w-[calc(100%_-_var(--rail))] select-none text-network tablet:left-0 tablet:w-full print:hidden" data-interactive-background aria-hidden="true" />;
}

