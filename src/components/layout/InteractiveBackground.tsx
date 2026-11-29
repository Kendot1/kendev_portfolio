"use client";

import { useEffect, useRef } from "react";

// Particle type for the glitter trail
type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  born: number;
  duration: number;
  isGlint: boolean;
  size: number;
  rotation: number;
  color: string;
};

// Dotted contour point
type ContourDot = {
  x: number;
  y: number;
  radius: number;
  alpha: number;
};

const MAX_PARTICLES = 60;
const FADE_DURATION_MS = 300;

export default function InteractiveBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    // Media query checks
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
    const forcedColors = matchMedia("(forced-colors: active)");
    const colorSchemeDark = matchMedia("(prefers-color-scheme: dark)");

    let width = 0;
    let height = 0;
    let animFrame = 0;
    let isDark = false;

    // Theme color tokens: soft graphite in light mode, muted slate in dark mode
    let dotColor = "rgba(42, 50, 56, 0.16)";
    let contourDots: ContourDot[] = [];

    // Pointer state (kept strictly outside React state)
    let pointerX = -100;
    let pointerY = -100;
    let isPointerMoving = false;
    let lastMoveTime = 0;
    let isPointerInside = false;
    let isInteracting = false; // hover on links/buttons/inputs/text

    // Particles array
    const particles: Particle[] = [];

    // Custom Arrow Cursor: sharp arrow with tip at (0,0) and teal diamond accent
    function drawCustomCursor(cx: number, cy: number, currentDark: boolean) {
      if (cx < 0 || cy < 0 || !isPointerInside) return;
      if (isInteracting) return; // Preserve native cursor cues for text/links/buttons

      ctx!.save();
      ctx!.translate(cx, cy);

      // Arrow path: Tip at (0, 0)
      ctx!.beginPath();
      ctx!.moveTo(0, 0);
      ctx!.lineTo(0, 15);
      ctx!.lineTo(4, 11.5);
      ctx!.lineTo(7.5, 17.5);
      ctx!.lineTo(10, 16);
      ctx!.lineTo(6.5, 10);
      ctx!.lineTo(12, 10);
      ctx!.closePath();

      // Outer contrasting outline for high visibility in both themes
      ctx!.lineWidth = 2.2;
      ctx!.lineJoin = "round";
      ctx!.strokeStyle = currentDark ? "#0d1117" : "#ffffff";
      ctx!.stroke();

      // Inner Arrow Fill
      ctx!.fillStyle = currentDark ? "#e6edf3" : "#172126";
      ctx!.fill();

      // Teal diamond accent nestled near the arrow body (x: 4.5, y: 5.5)
      ctx!.beginPath();
      ctx!.moveTo(4.5, 3.5);
      ctx!.lineTo(6.5, 5.5);
      ctx!.lineTo(4.5, 7.5);
      ctx!.lineTo(2.5, 5.5);
      ctx!.closePath();

      ctx!.fillStyle = "#167c70"; // Teal brand accent
      ctx!.fill();
      ctx!.lineWidth = 0.8;
      ctx!.strokeStyle = currentDark ? "#97cdbf" : "#45c7b6";
      ctx!.stroke();

      ctx!.restore();
    }

    // Generate original dotted contour lines:
    // Gather near outer edges and footer, fading before reaching main text column
    function generateContourLines(w: number, h: number) {
      const dots: ContourDot[] = [];
      if (w <= 0 || h <= 0) return dots;

      const centerMinX = w * 0.22;
      const centerMaxX = w * 0.78;
      const centerMaxY = h * 0.82;

      // 1. Left Contours (gather near left outer edge)
      const leftBands = 8;
      for (let b = 0; b < leftBands; b++) {
        const baseX = 15 + b * 22;
        const totalPoints = Math.floor(h / 14);
        for (let i = 0; i < totalPoints; i++) {
          const y = i * 14 + (b % 2) * 7;
          const curve = Math.sin(y * 0.008 + b) * 18 + Math.cos(y * 0.015) * 12;
          const x = baseX + curve;

          const distToCenter = Math.max(0, x - centerMinX);
          const edgeAlpha = Math.max(0, 1 - (b / leftBands) * 1.1) * (1 - Math.min(1, distToCenter / 60));
          if (edgeAlpha > 0.02 && (x < centerMinX + 40 || y > centerMaxY)) {
            dots.push({
              x,
              y,
              radius: 0.75 + (b % 3) * 0.25,
              alpha: edgeAlpha * 0.85,
            });
          }
        }
      }

      // 2. Right Contours (gather near right outer edge)
      const rightBands = 9;
      for (let b = 0; b < rightBands; b++) {
        const baseX = w - 15 - b * 24;
        const totalPoints = Math.floor(h / 14);
        for (let i = 0; i < totalPoints; i++) {
          const y = i * 14 + (b % 2) * 7;
          const curve = Math.cos(y * 0.007 + b * 1.2) * 22 + Math.sin(y * 0.016) * 14;
          const x = baseX + curve;

          const distToCenter = Math.max(0, centerMaxX - x);
          const edgeAlpha = Math.max(0, 1 - (b / rightBands) * 1.05) * (1 - Math.min(1, distToCenter / 70));
          if (edgeAlpha > 0.02 && (x > centerMaxX - 40 || y > centerMaxY)) {
            dots.push({
              x,
              y,
              radius: 0.75 + (b % 3) * 0.25,
              alpha: edgeAlpha * 0.85,
            });
          }
        }
      }

      // 3. Footer Gathering Contours (gather near bottom)
      const footerBands = 7;
      for (let b = 0; b < footerBands; b++) {
        const baseY = h - 12 - b * 20;
        const totalPoints = Math.floor(w / 16);
        for (let i = 0; i < totalPoints; i++) {
          const x = i * 16 + (b % 2) * 8;
          const curve = Math.sin(x * 0.01 + b) * 14 + Math.cos(x * 0.02) * 8;
          const y = baseY + curve;

          const distToCenter = Math.max(0, centerMaxY - y);
          const footerAlpha = Math.max(0, 1 - (b / footerBands) * 1.1) * (1 - Math.min(1, distToCenter / 50));
          if (footerAlpha > 0.02) {
            dots.push({
              x,
              y,
              radius: 0.8 + (b % 2) * 0.3,
              alpha: footerAlpha * 0.9,
            });
          }
        }
      }

      return dots;
    }

    // Spawn glitter particles behind moving cursor
    function spawnParticles(fromX: number, fromY: number, toX: number, toY: number, now: number) {
      if (reducedMotion.matches || forcedColors.matches || !finePointer.matches) return;

      const dx = toX - fromX;
      const dy = toY - fromY;
      const dist = Math.hypot(dx, dy);
      if (dist < 1.5) return;

      const count = Math.min(4, Math.max(1, Math.floor(dist / 8)));

      for (let i = 0; i < count; i++) {
        if (particles.length >= MAX_PARTICLES) {
          particles.shift();
        }

        const t = i / count;
        const scatterX = (Math.random() - 0.5) * 8;
        const scatterY = (Math.random() - 0.5) * 8;
        const px = fromX + dx * t + scatterX;
        const py = fromY + dy * t + scatterY;

        // Occasional 4-point glint (~22% probability)
        const isGlint = Math.random() < 0.22;
        const speed = 0.2 + Math.random() * 0.6;
        const angle = Math.random() * Math.PI * 2;

        const pColor = isDark
          ? Math.random() < 0.35
            ? "#45c7b6"
            : "#ffffff"
          : Math.random() < 0.35
          ? "#167c70"
          : "#3d474b";

        particles.push({
          x: px,
          y: py,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.15,
          born: now,
          duration: FADE_DURATION_MS + (Math.random() - 0.5) * 50,
          isGlint,
          size: isGlint ? 2.8 + Math.random() * 1.5 : 1.0 + Math.random() * 1.2,
          rotation: Math.random() * Math.PI,
          color: pColor,
        });
      }
    }

    // Batched RAF render loop: stops once the last particle fades
    function render(now: number) {
      animFrame = 0;
      ctx!.clearRect(0, 0, width, height);

      // 1. Static dotted contour lines
      ctx!.fillStyle = dotColor;
      for (let i = 0; i < contourDots.length; i++) {
        const dot = contourDots[i];
        ctx!.globalAlpha = dot.alpha;
        ctx!.beginPath();
        ctx!.arc(dot.x, dot.y, dot.radius, 0, Math.PI * 2);
        ctx!.fill();
      }

      // 2. Glitter trail particles
      let hasActiveParticles = false;
      if (!reducedMotion.matches && !forcedColors.matches && finePointer.matches) {
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          const age = now - p.born;

          if (age >= p.duration) {
            particles.splice(i, 1);
            continue;
          }

          hasActiveParticles = true;
          const life = 1 - age / p.duration;
          const alpha = Math.pow(life, 1.4);

          p.x += p.vx;
          p.y += p.vy;

          ctx!.save();
          ctx!.globalAlpha = alpha;
          ctx!.fillStyle = p.color;

          if (p.isGlint) {
            // 4-point sparkle star glint
            ctx!.translate(p.x, p.y);
            ctx!.rotate(p.rotation + (age / p.duration) * 0.4);
            const s = p.size;
            ctx!.beginPath();
            ctx!.moveTo(0, -s);
            ctx!.quadraticCurveTo(0, 0, s, 0);
            ctx!.quadraticCurveTo(0, 0, 0, s);
            ctx!.quadraticCurveTo(0, 0, -s, 0);
            ctx!.quadraticCurveTo(0, 0, 0, -s);
            ctx!.fill();
          } else {
            // Tiny crisp circular light point
            ctx!.beginPath();
            ctx!.arc(p.x, p.y, p.size * life, 0, Math.PI * 2);
            ctx!.fill();
          }
          ctx!.restore();
        }
      }

      // 3. Custom sharp arrow cursor (only when moving over canvas / default space)
      if (!reducedMotion.matches && !forcedColors.matches && finePointer.matches && isPointerInside) {
        drawCustomCursor(pointerX, pointerY, isDark);
      }

      // Stop rendering once pointer stops and all particles have faded
      const recentlyMoved = now - lastMoveTime < 100;
      if (hasActiveParticles || (isPointerMoving && recentlyMoved)) {
        animFrame = requestAnimationFrame(render);
      }
    }

    function requestRender() {
      if (!animFrame) {
        animFrame = requestAnimationFrame(render);
      }
    }

    function resize() {
      if (animFrame) {
        cancelAnimationFrame(animFrame);
        animFrame = 0;
      }

      const rect = canvas!.getBoundingClientRect();
      width = Math.round(rect.width);
      height = Math.round(rect.height);
      if (!width || !height) return;

      const ratio = Math.min(devicePixelRatio || 1, 2);
      canvas!.width = Math.round(width * ratio);
      canvas!.height = Math.round(height * ratio);
      ctx!.setTransform(ratio, 0, 0, ratio, 0, 0);

      const themeAttr = document.documentElement.dataset.theme;
      isDark = themeAttr === "dark" || (!themeAttr && colorSchemeDark.matches);

      // Soft graphite on light canvas, muted slate on dark canvas
      dotColor = isDark ? "rgba(148, 168, 180, 0.22)" : "rgba(42, 50, 56, 0.16)";

      contourDots = generateContourLines(width, height);
      render(performance.now());
    }

    function onPointerMove(e: PointerEvent) {
      if (document.hidden) return;
      if (!finePointer.matches || e.pointerType === "touch") return;

      const rect = canvas!.getBoundingClientRect();
      const newX = e.clientX - rect.left;
      const newY = e.clientY - rect.top;

      if (newX < 0 || newY < 0 || newX > width || newY > height) {
        isPointerInside = false;
        requestRender();
        return;
      }

      const target = e.target instanceof Element ? e.target : null;
      // Preserve standard cursor cues for interactive elements, text selection, links
      const isOverInteractive = Boolean(
        target?.closest(
          "a, button, input, textarea, select, summary, dialog, [role='button'], [role='tab'], [contenteditable='true']"
        )
      );
      const isSelectingText = Boolean(document.getSelection()?.toString());
      isInteracting = isOverInteractive || isSelectingText;

      const now = performance.now();
      isPointerInside = true;
      isPointerMoving = true;
      lastMoveTime = now;

      if (pointerX >= 0 && pointerY >= 0) {
        spawnParticles(pointerX, pointerY, newX, newY, now);
      }

      pointerX = newX;
      pointerY = newY;
      requestRender();
    }

    function onPointerLeave() {
      isPointerInside = false;
      isPointerMoving = false;
      requestRender();
    }

    function onVisibilityChange() {
      if (document.hidden) {
        if (animFrame) cancelAnimationFrame(animFrame);
        animFrame = 0;
        particles.length = 0;
      } else {
        resize();
      }
    }

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    const themeObserver = new MutationObserver(resize);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave, { passive: true });
    window.addEventListener("blur", onPointerLeave);
    window.addEventListener("visibilitychange", onVisibilityChange);
    reducedMotion.addEventListener("change", resize);
    finePointer.addEventListener("change", resize);
    forcedColors.addEventListener("change", resize);
    colorSchemeDark.addEventListener("change", resize);

    resize();

    return () => {
      if (animFrame) cancelAnimationFrame(animFrame);
      resizeObserver.disconnect();
      themeObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("blur", onPointerLeave);
      window.removeEventListener("visibilitychange", onVisibilityChange);
      reducedMotion.removeEventListener("change", resize);
      finePointer.removeEventListener("change", resize);
      forcedColors.removeEventListener("change", resize);
      colorSchemeDark.removeEventListener("change", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-0 h-full w-full select-none print:hidden"
      data-interactive-background
      aria-hidden="true"
    />
  );
}

