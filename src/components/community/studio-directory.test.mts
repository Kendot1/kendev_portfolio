import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("studio has no campus directory while retaining movement and interaction", () => {
  const source = readFileSync(new URL("./CommunityStudio.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(source, /Campus directory|Studio rooms and actions/);
  assert.match(source, /data-studio-stage/);
  assert.match(source, /nearestStation\(world\.current\.local\)/);
  assert.match(source, /id="studio-controls"/);
});
