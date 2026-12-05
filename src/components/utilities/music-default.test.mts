import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";

const source = readFileSync(new URL("./MusicPlayer.tsx", import.meta.url), "utf8");
test("loads the official default track on first opening without replacing it later", () => {
  assert.match(source, /lJvRohYSrZM/);
  assert.match(source, /if \(!youtube\)\s*setYoutube\(defaultTrack\)/);
  assert.match(source, /hidden=\{!open\}/);
});
