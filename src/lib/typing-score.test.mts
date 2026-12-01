import assert from "node:assert/strict";
import { test } from "node:test";
import { scoreTyping } from "./typing-score.ts";

test("does not award a space that was never typed", () => {
  const score = scoreTyping(["code"], ["code"], 30_000);
  assert.equal(score.correct, 4);
  assert.equal(score.accuracy, 100);
});

test("counts a delimiter, extra and missed characters without counting untouched words", () => {
  const score = scoreTyping(["code", "type", "ahead"], ["codex", "ty", ""], 30_000);
  assert.deepEqual([score.correct, score.incorrect, score.extra, score.missed], [8, 0, 1, 2]);
  assert.equal(score.accuracy, 89);
});

test("reports zero speed and accuracy for an untouched run", () => {
  const score = scoreTyping(["type"], [""], 30_000);
  assert.deepEqual([score.wpm, score.rawWpm, score.accuracy], [0, 0, 0]);
});
