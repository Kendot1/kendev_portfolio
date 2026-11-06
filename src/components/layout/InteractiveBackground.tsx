"use client";

import { useEffect, useRef } from "react";

type Cell = { x: number; y: number; heat: number; touched: number };
const SPACING = 18;
const RADIUS = 82;
const FADE_MS = 480;
const IDLE_MS = 2300;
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
    let idleTimer = 0, lastActivity = 0;
    let running = false;
    let ink = "", accent = "";
    let last: { x: number; y: number } | null = null;
    function wake() {
      if (document.hidden || reduced.matches) return;
      running = true;
      lastActivity = performance.now();
      window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => { running = false; idleTimer = 0; stopWhenIdle(); }, IDLE_MS);
    }
    function schedule() { if (!frame && !document.hidden && !reduced.matches) frame = requestAnimationFrame(paint); }

    function stopWhenIdle() {
      idleTimer = 0;
      if (running || document.hidden) return;
      const now = performance.now();
      if (cells.some((cell) => cell.heat > 0 && now - cell.touched < FADE_MS)) {
        idleTimer = window.setTimeout(stopWhenIdle, 50);
        return;
      }
      cancelAnimationFrame(frame);
      frame = 0;
      paint(now);
    }
    function paint(now: number) {
      frame = 0;
      ctx!.clearRect(0, 0, width, height);
      let active = false;
      for (const cell of cells) {
        const age = now - cell.touched;
        const heat = reduced.matches ? cell.heat : age < FADE_MS ? cell.heat * Math.pow(1 - age / FADE_MS, 2) : 0;
        ctx!.fillStyle = ink;
        ctx!.beginPath(); ctx!.arc(cell.x, cell.y, 0.65, 0, Math.PI * 2); ctx!.fill();
        if (heat <= 0.002) { cell.heat = 0; continue; }
        active = true;
        ctx!.save(); ctx!.globalAlpha = heat * 0.78; ctx!.fillStyle = accent;
        ctx!.beginPath(); ctx!.arc(cell.x, cell.y, 0.65 + heat * 1.1, 0, Math.PI * 2); ctx!.fill();
        ctx!.restore();
      }
      if (active && (!running || now - lastActivity < IDLE_MS)) schedule();
    }
    function resize() {
      cancelAnimationFrame(frame); frame = 0;
      window.clearTimeout(idleTimer); idleTimer = 0; running = false; last = null;
      const rect = surface!.getBoundingClientRect(); width = Math.round(rect.width); height = Math.round(rect.height); left = rect.left; top = rect.top;
      if (!width || !height) return;
      const ratio = Math.min(devicePixelRatio || 1, 2);
      surface!.width = Math.round(width * ratio); surface!.height = Math.round(height * ratio); ctx!.setTransform(ratio, 0, 0, ratio, 0, 0);
      const dark = document.documentElement.dataset.theme === "dark" || (!document.documentElement.dataset.theme && scheme.matches);
      ink = dark ? "rgba(190,196,198,.24)" : "rgba(74,80,82,.24)";
      // Grayscale highlights only; never introduce the reference's teal accent.
      accent = dark ? "#d0d4d5" : "#555b5d";
      cells = []; columns = Math.ceil(width / SPACING);
      for (let y = 9; y < height; y += SPACING) for (let x = 9; x < width; x += SPACING) cells.push({ x, y, heat: 0, touched: -FADE_MS });
      paint(performance.now());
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
        cell.heat = Math.max(current, (1 - distance / RADIUS) ** 2.2); cell.touched = now;
      }
    }
    function move(event: PointerEvent) {
      if (document.hidden) return;
      const target = event.target instanceof Element ? event.target : null;
      const overIcon = target?.closest("svg, [data-cursor-effect]");
      if (target?.closest(CONTROLS) && !overIcon) return;
      if (!fine.matches && event.pointerType !== "touch") return;
      const rect = surface!.getBoundingClientRect();
      width = Math.round(rect.width); height = Math.round(rect.height); left = rect.left; top = rect.top;
      const x = event.clientX - left, y = event.clientY - top;
      if (x < 0 || y < 0 || x >= width || y >= height || document.querySelector("dialog[open]") || document.getSelection()?.toString()) { clearPointer(); return; }
      if (reduced.matches) {
        for (const cell of cells) {
          const distance = Math.hypot(cell.x - x, cell.y - y);
          cell.heat = distance < RADIUS ? (1 - distance / RADIUS) ** 2.2 : 0;
        }
        last = { x, y }; paint(performance.now()); return;
      }
      brush(x, y, performance.now()); last = { x, y }; wake(); schedule();
    }
    function clearPointer() { last = null; if (reduced.matches) { for (const cell of cells) cell.heat = 0; ctx!.clearRect(0, 0, width, height); } }
    function leave(event: PointerEvent) { if (!event.relatedTarget) clearPointer(); }
    function visibility() { if (document.hidden) { cancelAnimationFrame(frame); frame = 0; window.clearTimeout(idleTimer); idleTimer = 0; running = false; last = null; } else resize(); }
    const observer = new ResizeObserver(resize); observer.observe(surface);
    const theme = new MutationObserver(resize); theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    document.addEventListener("pointermove", move, { passive: true }); document.addEventListener("pointerout", leave, { passive: true });
    window.addEventListener("blur", clearPointer); window.addEventListener("scroll", clearPointer, { passive: true }); document.addEventListener("visibilitychange", visibility);
    reduced.addEventListener("change", resize); fine.addEventListener("change", resize); scheme.addEventListener("change", resize);
    return () => {
      cancelAnimationFrame(frame); window.clearTimeout(idleTimer); observer.disconnect(); theme.disconnect();
      document.removeEventListener("pointermove", move); document.removeEventListener("pointerout", leave); window.removeEventListener("blur", clearPointer); window.removeEventListener("scroll", clearPointer); document.removeEventListener("visibilitychange", visibility);
      reduced.removeEventListener("change", resize); fine.removeEventListener("change", resize); scheme.removeEventListener("change", resize);
    };
  }, []);
  return <>

    <canvas ref={canvas} className="pointer-events-none fixed inset-y-0 right-0 left-[var(--rail)] z-0 h-full w-[calc(100%_-_var(--rail))] select-none text-network tablet:left-0 tablet:w-full print:hidden" data-interactive-background aria-hidden="true" />
  </>;
}

