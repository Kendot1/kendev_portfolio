import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("./CommunityStudio.tsx", import.meta.url), "utf8");

test("joining requires an explicit character and defers the scene and connection", () => {
  assert.match(source, /useState<AvatarId \| null>\(null\)/);
  assert.doesNotMatch(source, /readAvatar\(/);
  assert.match(source, /if \(!joined\) return;\s*const state = world\.current;\s*const controller/);
  assert.match(source, /joined && \(failed \?/);
  assert.match(source, /if\s*\(!selected\)\s*return/);
  assert.match(source, /disabled=\{!selected\}/);
});
