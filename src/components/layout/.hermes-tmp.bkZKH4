import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";

const source = readFileSync(new URL("./Navbar.tsx", import.meta.url), "utf8");
const hero = readFileSync(new URL("../sections/Hero.tsx", import.meta.url), "utf8");

test("resume belongs in the intro, not the sidebar header", () => {
  assert.doesNotMatch(source, /header-resume|href="\/resume\.pdf"/);
  assert.match(hero, /hero-heading-row[^\n]*\n\s*<h1[^\n]*\n\s*<a className="hero-resume/);
  assert.match(hero, /href="\/resume\.pdf" download/);
  assert.match(hero, /aria-label="Download résumé \(PDF\)" title="Download résumé \(PDF\)"/);
});
