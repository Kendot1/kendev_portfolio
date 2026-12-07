import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const component = readFileSync(new URL("./CommunityStudio.tsx", import.meta.url), "utf8");
const css = readFileSync(new URL("./CommunityRoom.module.css", import.meta.url), "utf8");

test("stage stays within the viewport and touch controls remain usable at narrow widths", () => {
  assert.match(css, /max-height:min\(70svh,680px\)/);
  assert.match(css, /@media\(max-width:460px\)[\s\S]*?max-height:58svh/);
  assert.match(css, /\.pad button\{min-width:44px;min-height:44px/);
});

test("joined visitors can change outfits in an overlay without replacing the studio", () => {
  assert.match(component, /className=\{styles\.changeCharacter\} onClick=\{\(\)=>setPickerOpen\(true\)\}/);
  assert.match(component, /pickerOpen \? styles\.pickerOverlay/);
  assert.match(component, /world\.current\.local\.outfitId = item\.id/);
  assert.doesNotMatch(component, /setWorld\(|world\.current\.local\s*=\s*\{/);
  assert.match(css, /\.layout:not\(\.choosing\)>\.pickerOverlay\{position:fixed/);
});
