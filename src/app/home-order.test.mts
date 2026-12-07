import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";

test("contribution history follows the hero and precedes projects", () => {
  const page = readFileSync(new URL("./page.tsx", import.meta.url), "utf8");
  assert.match(page, /<Hero\s*\/>\s*<GithubHistory\s*\/>\s*<Projects\s*\/>/);
});
