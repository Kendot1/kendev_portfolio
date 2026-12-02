"use client";

import { useEffect, useRef } from "react";
import styles from "@/styles/leaderboard.module.css";

const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const threshold = (x: number, y: number) => (bayer[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
const hash = (x: number) => ((Math.imul(x ^ 2039, 1597334677) >>> 0) % 997) / 997;
const ridge = [16, 23, 32, 20, 15, 7, 14, 10, 6, 13, 8, 14, 21, 33, 19, 16];
const cloud = [[0, 19], [0, 13], [6, 13], [6, 10], [13, 10], [13, 7], [19, 7], [19, 3], [23, 3], [23, 0], [31, 0], [31, 2], [36, 2], [36, 5], [40, 5], [40, 9], [47, 9], [47, 12], [53, 12], [53, 16], [57, 16], [57, 19], [52, 19], [52, 21], [7, 21], [7, 19]];
const lifetime = 235;
type Glint = { x: number; y: number; born: number; cross: boolean };

function paintScene(ctx: CanvasRenderingContext2D, w: number, h: number, dark: boolean, opaque: boolean, hills: boolean) {
  const gray = (light: number, night: number) => {
    const level = dark ? night : light;
    return `rgb(${level},${level},${level})`;
  }
  ctx.fillStyle = gray(240, 25);
  if (opaque) ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = gray(216, 38);
  for (let y = 0; y < Math.min(53, h); y++) {
    const reach = Math.min(122, w * 0.38);
    for (let x = 0; x < reach; x++) {
      const density = 0.8 * (1 - x / reach) ** 1.8 * (1 - y / 53) ** 1.4;
      if (density > threshold(x, y)) ctx.fillRect(x, y, 1, 1);
      if (density > threshold(w - x, y)) ctx.fillRect(w - 1 - x, y, 1, 1);
    }
  }

  function drawCloud(left: number, top: number, mirror: boolean) {
    ctx.save();
    ctx.translate(left, top);
    if (mirror) ctx.scale(-1, 1);
    ctx.beginPath();
    cloud.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.closePath();
    ctx.fillStyle = gray(231, 35);
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = gray(185, 62);
    for (let y = 6; y < 22; y++) {
      for (let x = 0; x < 57; x++) {
        if (threshold(x, y) < (y - 6) / 23) ctx.fillRect(x, y, 1, 1);
      }
    }
    ctx.restore();
    ctx.strokeStyle = gray(163, 79);
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }

  if (w > 295) {
    drawCloud(-9.5, Math.round(h * 0.38) + 0.5, false);
    drawCloud(w + 17.5, Math.round(h * 0.27) + 0.5, true);
  }
  ctx.fillStyle = gray(171, 87);
  for (const [x, y, plus] of [[12, 23, 1], [37, 17, 0], [56, 8, 0], [25, 40, 0], [w - 48, 23, 1], [w - 19, 17, 0], [w - 32, 36, 0]]) {
    ctx.fillRect(x, y, 1, 1);
    if (plus) { ctx.fillRect(x - 1, y, 3, 1); ctx.fillRect(x, y - 1, 1, 3); }
  }

  if (!hills) return;
  for (let x = 0; x < w; x++) {
    const sample = (x / w) * (ridge.length - 1);
    const i = Math.floor(sample);
    const crest = ridge[i] + (ridge[i + 1] - ridge[i]) * (sample - i);
    const back = Math.round(crest + 1.4 * Math.sin(x * 0.27));
    const front = Math.round(5 + back * 0.44 + 3 * Math.sin(x * 0.092 + 2));
    ctx.fillStyle = gray(202, 48);
    ctx.fillRect(x, h - back, 1, back);
    ctx.fillStyle = gray(170, 67);
    for (let y = front; y < back; y++) {
      const shade = 0.58 - (y - front) / 40 + 0.2 * Math.sin(x * 0.105 + y * 0.31);
      if (threshold(x, y) < shade) ctx.fillRect(x, h - y, 1, 1);
    }
    ctx.fillStyle = gray(155, 79);
    ctx.fillRect(x, h - front, 1, front);
    ctx.fillStyle = gray(126, 96);
    for (let y = 2; y < front; y++) {
      if (threshold(x, y) < 0.32 + 0.19 * Math.sin(x * 0.22 - y * 0.57)) ctx.fillRect(x, h - y, 1, 1);
    }
    if (x % 5 === 0 && hash(x) > 0.34) {
      const y = h - 3 - Math.floor(hash(x + 7) * 4);
      ctx.fillRect(x, y - 2, 1, 3);
      ctx.fillRect(x - 1, y - 1, 3, 1);
    }
    ctx.fillStyle = (x & 1) ? gray(113, 100) : gray(176, 70);
    ctx.fillRect(x, h - 1, 1, 1);
  }
}

export default function PixelLandscape({ variant }: {variant: "portfolio" | "community" | "leaderboard"}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const scene = document.createElement("canvas");
    const base = scene.getContext("2d");
    const host = variant === "leaderboard" ? canvas?.parentElement : window;
    if (!canvas || !ctx || !base || !host) return;
    const motion = matchMedia("(prefers-reduced-motion: no-preference) and (forced-colors: none)");
    const systemTheme = matchMedia("(prefers-color-scheme: dark)");
    let frame = 0;
    let last = -Infinity;
    let dark = false;
    let points: Glint[] = [];
    const paint = (now: number) => {
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.globalAlpha = variant === "leaderboard" ? 1 : variant === "community" ? .24 : .22;
      ctx.drawImage(scene, 0, 0);
      if (variant !== "leaderboard" && dark) ctx.globalAlpha = 1;
      ctx.fillStyle = dark ? "#fafafa" : "#222";
      points = points.filter(p => now - p.born < lifetime);
      for (const p of points) {
        ctx.globalAlpha = (1 - (now - p.born) / lifetime) * (p.cross ? 0.66 : 0.25);
        ctx.fillRect(p.x, p.y, 1, 1);
        if (p.cross) { ctx.fillRect(p.x - 1, p.y, 3, 1); ctx.fillRect(p.x, p.y - 1, 1, 3); }
      }
      frame = points.length ? requestAnimationFrame(paint) : 0;
    };
    const reset = () => {
      cancelAnimationFrame(frame);
      points = [];
      last = -Infinity;
      paint(performance.now());
    };
    const resize = () => {
      dark = (document.documentElement.dataset.theme ?? (systemTheme.matches ? "dark" : "light")) === "dark";
      scene.width = canvas.width = Math.ceil(canvas.clientWidth / 4);
      scene.height = canvas.height = Math.ceil(canvas.clientHeight / 4);
      if (!scene.width || !scene.height) return;
      const nearFooter = document.querySelector("body > footer")?.getBoundingClientRect().top ?? Infinity;
      paintScene(base, scene.width, scene.height, dark, variant === "leaderboard", variant !== "portfolio" || nearFooter < innerHeight + 110);
      reset();
    };
    const move = (event: Event) => {
      if (!canvas.width || !motion.matches || !(event instanceof PointerEvent) || event.pointerType !== "mouse" || (variant !== "leaderboard" && document.querySelector("dialog[open]")) || (event.target instanceof Element && event.target.closest("button, a, input, table, [data-keyboard], [data-studio-stage]"))) return;
      const now = performance.now();
      if (now - last < 42) return;
      last = now;
      const x = Math.floor(event.clientX * canvas.width / canvas.clientWidth);
      const y = Math.floor(event.clientY * canvas.height / canvas.clientHeight);
      for (let i = 0; i < 16; i++) {
        const angle = Math.random() * Math.PI * 2;
        const distance = 2 + Math.random() * 7;
        points.push({ x: x + Math.round(Math.cos(angle) * distance), y: y + Math.round(Math.sin(angle) * distance), born: now, cross: i < 2 });
      }
      points = points.slice(-56);
      if (!frame) paint(now);
    };
    const theme = new MutationObserver(resize);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const bounds = new ResizeObserver(resize);
    bounds.observe(canvas);
    systemTheme.addEventListener("change", resize);
    motion.addEventListener("change", resize);
    host.addEventListener("pointermove", move, { passive: true });
    const footer = variant === "portfolio" ? document.querySelector("body > footer") : null;
    const footerObserver = footer ? new IntersectionObserver(resize, {rootMargin:"110px"}) : null;
    if (footer) footerObserver?.observe(footer);
    resize();
    return () => {
      cancelAnimationFrame(frame);
      theme.disconnect();
      bounds.disconnect();
      footerObserver?.disconnect();
      systemTheme.removeEventListener("change", resize);
      motion.removeEventListener("change", resize);
      host.removeEventListener("pointermove", move);
    };
  }, [variant]);
  return <canvas ref={canvasRef} className={`${styles.scenery} ${variant === "leaderboard" ? "" : "z-0 print:hidden"}`} data-interactive-background={variant !== "leaderboard" ? "true" : undefined} data-landscape={variant} aria-hidden="true" />;
}
