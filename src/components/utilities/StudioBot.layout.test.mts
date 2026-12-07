import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { placeStudioBot } from "../../lib/studio-bot-position.ts";

const source = readFileSync(new URL("./StudioBot.tsx", import.meta.url), "utf8");

test("growing a reply near the phone music launcher stays on screen without covering it", () => {
  const viewport = { left: 0, top: 0, right: 320, bottom: 540 };
  const music = { left: 252, top: 472, right: 304, bottom: 524 };
  assert.deepEqual(placeStudioBot({ x: 290, y: 480 }, 272, 230, viewport, music), { x: 40, y: 234 });
});

test("desktop drag preserves positions away from the music launcher", () => {
  const point = { x: 120, y: 200 };
  assert.deepEqual(placeStudioBot(point, 272, 230, { left: 0, top: 0, right: 1440, bottom: 900 }, { left: 1372, top: 832, right: 1424, bottom: 884 }), point);
});
test("Studio Bot has draggable sprite, compact actions, and reply card", () => {
  assert.match(source, /setPosition/);
  assert.match(source, /localStorage/);
  assert.match(source, /Ask a question/);
  assert.match(source, /Read reply aloud/);
  assert.match(source, /Collapse Studio Bot/);
  assert.doesNotMatch(source, /aria-label="About FOODCAST"/);
  assert.match(source, /data-music-trigger/);
  assert.match(source, /onLostPointerCapture/);
  assert.match(source, /setPointerCapture/);
});
