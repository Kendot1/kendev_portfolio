"use client";

import { useEffect, useRef } from "react";


type Fragment = { x: number; y: number; alpha: number; dx: number; dy: number };
type Cell = { x: number; y: number; amount: number; fragments: Fragment[] };

const CELL_SIZE = 16;
const FRAGMENT_SIZE = 4;
const RADIUS = 88;
const CONTENT = "a, button, input, textarea, select, summary, dialog, .site-header, .hero-copy, figure, img, h1, h2, h3, h4, p, .logo-grid, .education-content, .project-entry-copy, .certification-copy";

export default function InteractiveBackground() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const surface = canvas.current;
    const context = surface?.getContext("2d", { willReadFrequently: true });
    const artwork = document.createElement("canvas");
    const drawing = artwork.getContext("2d", { willReadFrequently: true });
    if (!surface || !context || !drawing) return;

    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = matchMedia("(any-hover: hover) and (any-pointer: fine)");
    const cells = new Map<number, Cell>();
    let width = 0;
    let height = 0;
    let left = 0;
    let top = 0;
    let columns = 0;
    let pixels: Uint8ClampedArray<ArrayBufferLike>;
    let pointer: { x: number; y: number } | null = null;
    let frame = 0;
    let previousTime = 0;
    let signal = "rgb(49, 143, 133)";

    function schedule() {
      if (!frame) frame = requestAnimationFrame(paint);
    }

    function makeCell(x: number, y: number): Cell {
      const fragments: Fragment[] = [];
      const angle = Math.atan2(y + CELL_SIZE / 2 - pointer!.y, x + CELL_SIZE / 2 - pointer!.x);
      for (let dy = 0; dy < CELL_SIZE; dy += FRAGMENT_SIZE) {
        for (let dx = 0; dx < CELL_SIZE; dx += FRAGMENT_SIZE) {
          let alpha = 0;
          for (let py = y + dy; py < Math.min(y + dy + FRAGMENT_SIZE, height); py++) {
            for (let px = x + dx; px < Math.min(x + dx + FRAGMENT_SIZE, width); px++) {
              alpha = Math.max(alpha, pixels[(py * width + px) * 4 + 3] / 255);
            }
          }
          if (!alpha) continue;
          const seed = Math.sin((x + dx) * 12.9898 + (y + dy) * 78.233) * 43758.5453;
          const spread = seed - Math.floor(seed);
          const direction = angle + (spread - 0.5) * 1.8;
          const distance = 12 + spread * 24;
          fragments.push({ x: x + dx, y: y + dy, alpha, dx: Math.cos(direction) * distance, dy: Math.sin(direction) * distance });
        }
      }
      return { x, y, amount: 0, fragments };
    }

    function paint(time: number) {
      if (!context) return;
      frame = 0;
      const elapsed = previousTime ? Math.min(64, time - previousTime) : 16;
      previousTime = time;
      if (pointer) {
        for (let row = Math.max(0, Math.floor((pointer.y - RADIUS) / CELL_SIZE)); row <= Math.min(Math.ceil(height / CELL_SIZE) - 1, Math.floor((pointer.y + RADIUS) / CELL_SIZE)); row++) {
          for (let column = Math.max(0, Math.floor((pointer.x - RADIUS) / CELL_SIZE)); column <= Math.min(columns - 1, Math.floor((pointer.x + RADIUS) / CELL_SIZE)); column++) {
            const key = row * columns + column;
            if (!cells.has(key)) cells.set(key, makeCell(column * CELL_SIZE, row * CELL_SIZE));
          }
        }
      }
      context.clearRect(0, 0, width, height);
      context.drawImage(artwork, 0, 0);
      let settling = false;
      context.fillStyle = signal;
      for (const [key, cell] of cells) {
        const distance = pointer ? Math.hypot(cell.x + CELL_SIZE / 2 - pointer.x, cell.y + CELL_SIZE / 2 - pointer.y) : RADIUS;
        const proximity = Math.max(0, Math.min(1, (RADIUS - distance) / 44));
        const target = proximity * proximity * (3 - 2 * proximity);
        if (Math.abs(target - cell.amount) < 0.002) cell.amount = target;
        else {
          cell.amount += (target - cell.amount) * (1 - Math.exp(-elapsed / (target > cell.amount ? 45 : 85)));
          settling = true;
        }
        if (!cell.amount) { cells.delete(key); continue; }
        const cellWidth = Math.min(CELL_SIZE, width - cell.x);
        const cellHeight = Math.min(CELL_SIZE, height - cell.y);
        context.clearRect(cell.x, cell.y, cellWidth, cellHeight);
        context.globalAlpha = 1 - cell.amount;
        context.drawImage(artwork, cell.x, cell.y, cellWidth, cellHeight, cell.x, cell.y, cellWidth, cellHeight);
        context.globalAlpha = 1;
      }
      // Paint debris after clearing every cell so neighboring tiles cannot erase it.
      for (const cell of cells.values()) {
        for (const fragment of cell.fragments) {
          context.globalAlpha = fragment.alpha * cell.amount * 0.9;
          const x = Math.round((fragment.x + fragment.dx * cell.amount) / FRAGMENT_SIZE) * FRAGMENT_SIZE;
          const y = Math.round((fragment.y + fragment.dy * cell.amount) / FRAGMENT_SIZE) * FRAGMENT_SIZE;
          context.fillRect(x, y, 3, 3);
        }
      }
      context.globalAlpha = 1;
      if (settling) schedule();
      else previousTime = 0;
    }

    function resize() {
      if (!surface || !context || !drawing) return;
      const bounds = surface.getBoundingClientRect();
      // Print preview and hidden layouts can temporarily report no drawable area.
      if (bounds.width < 1 || bounds.height < 1) {
        cancelAnimationFrame(frame);
        frame = 0;
        previousTime = 0;
        pointer = null;
        cells.clear();
        return;
      }
      left = bounds.left;
      top = bounds.top;
      width = Math.round(bounds.width);
      height = Math.round(bounds.height);
      columns = Math.ceil(width / CELL_SIZE);
      const ratio = Math.min(devicePixelRatio || 1, 2);
      surface.width = Math.round(width * ratio);
      surface.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      artwork.width = width;
      artwork.height = height;
      signal = getComputedStyle(surface).color;
      // Continuous neural connections at rest; only the hovered area becomes pixels.
      const nodes = Array.from({ length: Math.ceil(height / 80) + 2 }, (_, row) =>
        Array.from({ length: Math.ceil(width / 96) + 2 }, (_, column) => ({
          x: column * 96 + (row % 2) * 48 - 48 + Math.sin(row * 3 + column) * 14,
          y: row * 80 - 40 + Math.cos(column * 2 + row) * 14,
        })),
      );
      const opacity = (x: number) => 0.025 + 0.1 * Math.pow(Math.max(0, 1 - Math.min(x, width - x) / 260), 2);
      drawing.lineWidth = 0.8;
      nodes.forEach((row, rowIndex) => row.forEach((node, column) => {
        const neighbors = [row[column + 1], nodes[rowIndex + 1]?.[column]];
        if ((rowIndex + column) % 3 === 0) neighbors.push(nodes[rowIndex + 1]?.[column + 1]);
        for (const neighbor of neighbors) {
          if (!neighbor) continue;
          drawing.strokeStyle = signal;
          drawing.globalAlpha = opacity((node.x + neighbor.x) / 2);
          drawing.beginPath();
          drawing.moveTo(node.x, node.y);
          drawing.lineTo(neighbor.x, neighbor.y);
          drawing.stroke();
        }
        drawing.fillStyle = signal;
        drawing.globalAlpha = opacity(node.x) * 1.5;
        drawing.beginPath();
        drawing.arc(node.x, node.y, 1.6, 0, Math.PI * 2);
        drawing.fill();
      }));
      drawing.globalAlpha = 1;
      pixels = drawing.getImageData(0, 0, width, height).data;
      pointer = null;
      cells.clear();
      schedule();
    }

    function restore() {
      pointer = null;
      if (cells.size) schedule();
    }

    function move(event: PointerEvent) {
      if (reducedMotion.matches || !finePointer.matches || (event.pointerType !== "mouse" && event.pointerType !== "pen")) return;
      const x = event.clientX - left;
      const y = event.clientY - top;
      if (x < 0 || x >= width || y < 0 || y >= height || (event.target instanceof Element && event.target.closest(CONTENT))) { restore(); return; }
      pointer = { x, y };
      schedule();
    }

    function leave(event: PointerEvent) {
      if (!event.relatedTarget) restore();
    }

    function preferenceChanged() {
      pointer = null;
      cells.clear();
      schedule();
    }

    function visibilityChanged() {
      if (document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
        previousTime = 0;
        pointer = null;
        cells.clear();
      } else resize();
    }

    const observer = new ResizeObserver(resize);
    observer.observe(surface);
    const themeObserver = new MutationObserver(resize);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    document.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerout", leave, { passive: true });
    window.addEventListener("blur", restore);
    window.addEventListener("scroll", restore, { passive: true });
    document.addEventListener("visibilitychange", visibilityChanged);
    reducedMotion.addEventListener("change", preferenceChanged);
    finePointer.addEventListener("change", preferenceChanged);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      themeObserver.disconnect();
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerout", leave);
      window.removeEventListener("blur", restore);
      window.removeEventListener("scroll", restore);
      document.removeEventListener("visibilitychange", visibilityChanged);
      reducedMotion.removeEventListener("change", preferenceChanged);
      finePointer.removeEventListener("change", preferenceChanged);
    };
  }, []);

  return <canvas ref={canvas} className="pointer-events-none fixed inset-y-0 right-0 left-[var(--rail)] -z-10 h-full w-[calc(100%_-_var(--rail))] select-none text-network opacity-[var(--network-opacity)] tablet:left-0 tablet:w-full mobile:opacity-[calc(var(--network-opacity)_*_0.65)] print:hidden" data-interactive-background aria-hidden="true" />;
}
