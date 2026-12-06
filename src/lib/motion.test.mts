import { test } from "node:test";
import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";
import { motionInitializationScript } from "./motion.ts";

test("motion follows the system on load and when it changes", () => {
  const document = { documentElement: { dataset: {} as Record<string, string> } };
  let change = () => {};
  const media = { matches: true, addEventListener: (_: string, fn: () => void) => { change = fn; } };
  runInNewContext(motionInitializationScript, { document, matchMedia: () => media });
  assert.equal(document.documentElement.dataset.motion, "reduce");
  media.matches = false;
  change();
  assert.equal(document.documentElement.dataset.motion, "full");
});
