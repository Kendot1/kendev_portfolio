import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { cell, spriteRows, lookCell } from "../../lib/studio-bot-sprite.ts";

test("the original transparent atlas is served unchanged", () => {
  const original = readFileSync(new URL("../../../pixel-terminal.png", import.meta.url));
  const served = readFileSync(new URL("../../../public/studio-bot/pixel-terminal.png", import.meta.url));
  assert.ok(original.equals(served));
  assert.equal(served.readUInt32BE(16), 1536);
  assert.equal(served.readUInt32BE(20), 2288);
  assert.equal(served[25], 6); // RGBA PNG
});

test("every row uses fixed cells and excludes its unused columns", () => {
  assert.deepEqual(Object.values(spriteRows).map(row => row.length), [6, 8, 8, 4, 5, 8, 6, 6, 6, 8, 8]);
  Object.values(spriteRows).forEach((row, y) => row.forEach((frame, x) => {
    assert.deepEqual(frame, { x: 192 * x, y: 208 * y });
  }));
  assert.deepEqual(cell, { width: 192, height: 208 });
  assert.deepEqual(lookCell(0), spriteRows.look1[0]);
  assert.deepEqual(lookCell(15), spriteRows.look2[7]);
});
