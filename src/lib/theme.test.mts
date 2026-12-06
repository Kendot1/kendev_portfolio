import { test } from "node:test";
import assert from "node:assert/strict";
import { applyTheme } from "./theme.ts";

test("pixel reveal uses a short edge-only mask on the new snapshot", async () => {
  let animation: { frames: Keyframe[]; options: KeyframeAnimationOptions } | undefined;
  const previous = { document: globalThis.document, matchMedia: globalThis.matchMedia, window: globalThis.window, CSS: globalThis.CSS };
  Object.assign(globalThis, {
    window: { innerWidth: 1920, innerHeight: 1080 }, CSS: { supports: () => true, registerProperty() {} },
    matchMedia: () => ({ matches: false }),
    document: { hidden: false, documentElement: { dataset: { theme: "light" }, style: { setProperty() {} }, animate: (frames: Keyframe[], options: KeyframeAnimationOptions) => { animation = { frames, options }; } }, querySelectorAll: () => [], startViewTransition: (update: () => void) => { update(); return { skipTransition() {}, ready: Promise.resolve(), finished: new Promise(() => {}) }; } },
  });
  try {
    applyTheme("dark", { x: 960, y: 540 });
    await Promise.resolve();
    assert.ok(animation);
    assert.equal(animation.options.pseudoElement, "::view-transition-new(root)");
    assert.ok(Number(animation.options.duration) >= 300 && Number(animation.options.duration) <= 400);
    assert.ok(animation.frames.every(frame => typeof frame.maskImage === "string" && frame.maskImage.includes("data:image/svg+xml")));
    assert.equal(animation.options.duration, 400);
    const svg = decodeURIComponent(String(animation.frames[Math.floor(animation.frames.length / 2)].maskImage));
    assert.ok(svg.includes('width="1920" height="1080"'));
    assert.ok(svg.includes('<path'));
    assert.ok(!svg.includes('width="48" height="48"'));
  } finally { Object.assign(globalThis, previous); }
});

test("reduced motion uses the fade fallback", () => {
  const dataset: Record<string, string> = { theme: "light" };
  const previous = { document: globalThis.document, matchMedia: globalThis.matchMedia, CSS: globalThis.CSS };
  Object.assign(globalThis, {
    CSS: { supports: () => true }, matchMedia: () => ({ matches: true }),
    document: { hidden: false, documentElement: { dataset, animate() { throw new Error("unexpected animation"); } }, querySelectorAll: () => [], startViewTransition: (update: () => void) => { update(); return { skipTransition() {}, finished: Promise.resolve() }; } },
  });
  try {
    applyTheme("dark", { x: 20, y: 30 });
    assert.equal(dataset.theme, "dark");
    assert.equal(dataset.themeTransition, "fade");
  } finally { Object.assign(globalThis, previous); }
});

test("unsupported clip paths retain the fade transition", () => {
  const dataset: Record<string, string> = { theme: "light" };
  const previous = { document: globalThis.document, matchMedia: globalThis.matchMedia, CSS: globalThis.CSS };
  Object.assign(globalThis, {
    CSS: { supports: () => false }, matchMedia: () => ({ matches: false }),
    document: { hidden: false, documentElement: { dataset, animate() { throw new Error("unexpected animation"); } }, querySelectorAll: () => [], startViewTransition: (update: () => void) => { update(); return { skipTransition() {}, ready: Promise.resolve(), finished: Promise.resolve() }; } },
  });
  try {
    applyTheme("dark", { x: 20, y: 30 });
    assert.equal(dataset.theme, "dark");
    assert.equal(dataset.themeTransition, "fade");
  } finally { Object.assign(globalThis, previous); }
});

test("user selection captures the previous view before changing the theme", () => {
  let callback: (() => void) | undefined;
  const dataset: Record<string, string> = { theme: "light" };
  const previous = { document: globalThis.document, matchMedia: globalThis.matchMedia };
  Object.assign(globalThis, {
    document: { documentElement: { dataset, style: { setProperty() {} } }, hidden: false, querySelectorAll: () => [], startViewTransition: (update: () => void) => { callback = update; return { skipTransition() {}, ready: Promise.resolve(), finished: Promise.resolve() }; } },
    matchMedia: () => ({ matches: false }),
  });
  try {
    applyTheme("dark", { x: 20, y: 30 });
    assert.equal(dataset.theme, "light");
    assert.ok(callback);
    callback();
    assert.equal(dataset.theme, "dark");
  } finally { Object.assign(globalThis, previous); }
});

test("rapid theme selections keep the latest choice when transition callbacks are delayed", () => {
  const callbacks: Array<() => void> = [];
  const dataset: Record<string, string> = { theme: "light", motion: "full" };
  const previous = { document: globalThis.document, matchMedia: globalThis.matchMedia };
  Object.assign(globalThis, {
    document: { documentElement: { dataset, style: { setProperty() {} } }, hidden: false, querySelectorAll: () => [], startViewTransition: (callback: () => void) => { callbacks.push(callback); return { skipTransition() {}, finished: Promise.resolve() }; } },
    matchMedia: () => ({ matches: false }),
  });
  try {
    applyTheme("dark", { x: 20, y: 30 });
    applyTheme("light", { x: 20, y: 30 });
    callbacks.forEach(callback => callback());
    assert.equal(dataset.theme, "light");
    assert.equal(dataset.themePreference, "light");
  } finally { Object.assign(globalThis, previous); }
});
