import { test, expect } from "@playwright/test";

async function openTyping(page) {
  await page.goto("/");
  await page.getByRole("button", { name: /Typing Test/ }).click();
  const dialog = page.locator("dialog[data-typing-dialog]");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Untimed practice" })).toBeVisible();
  await dialog.getByRole("button", { name: "Untimed practice" }).click();
  await expect(dialog.locator("[data-typing-passage] .letter[data-caret]")).toHaveCount(1);
  return dialog;
}

test("typing passage shows a readable active-word highlight and visible graphite caret; backspace restores position", async ({ page }) => {
  const dialog = await openTyping(page);
  const input = dialog.getByRole("textbox", { name: "Type the passage" });
  const passage = dialog.locator("[data-typing-passage]");
  const firstWord = (await passage.locator(".word").first().innerText()).trim();
  await input.fill(firstWord.slice(0, 2));
  const caret = passage.locator(".letter[data-caret]");
  await expect(caret).toHaveCount(1);
  await expect(caret).toHaveAttribute("data-current-word", "true");
  await expect(passage.locator(".letter[data-letter=correct]")).toHaveCount(2);
  const caretStyle = await caret.evaluate(el => getComputedStyle(el, "::before").borderLeftColor);
  expect(caretStyle).not.toBe("rgba(0, 0, 0, 0)");
  await input.press("Backspace");
  await expect(passage.locator(".letter[data-letter=correct]")).toHaveCount(1);
  await expect(passage.locator(".letter[data-caret]")).toHaveCount(1);
});

test("typing mistakes are underlined without color being the only feedback", async ({ page }) => {
  const dialog = await openTyping(page);
  const input = dialog.getByRole("textbox", { name: "Type the passage" });
  const passage = dialog.locator("[data-typing-passage]");
  const firstWord = (await passage.locator(".word").first().innerText()).trim();
  const wrong = firstWord[0] === "x" ? "z" : "x";
  await input.fill(wrong);
  const error = passage.locator(".letter[data-letter=incorrect]");
  await expect(error).toHaveCount(1);
  expect(await error.evaluate(el => getComputedStyle(el).textDecorationLine)).toContain("underline");
  await expect(passage.locator(".letter[data-caret]")).toHaveCount(1);
});

test("typing passage remains a compact reading block and retains all 61 keyboard keys", async ({ page }) => {
  const dialog = await openTyping(page);
  await expect(dialog.locator("[data-keyboard] button")).toHaveCount(61);
  const height = await dialog.locator("[data-typing-passage]").evaluate(el => el.getBoundingClientRect().height);
  expect(height).toBeLessThan(180);
  await expect(dialog.getByRole("button", { name: "Key sounds" })).toBeVisible();
});

test("sidebar email and independent music row are aligned and keyboard focus is visible", async ({ page }) => {
  await page.goto("/");
  const email = page.getByRole("link", { name: "kennethbitun344@gmail.com" });
  await expect(email).toHaveAttribute("href", "mailto:kennethbitun344@gmail.com");
  await expect(page.getByText("Find me online")).toHaveCount(0);
  const music = page.locator(".dock-music-toggle");
  await expect(music).toBeVisible();
  await expect(music).toHaveAttribute("aria-pressed", "false");
  await music.focus();
  await expect(music).toBeFocused();
  expect(await music.evaluate(el => getComputedStyle(el).outlineStyle)).toBe("solid");
  await music.click();
  await expect(music).toHaveAttribute("aria-pressed", "true");
});

test("one shared pixel landscape is visible in light/dark and at mobile width", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator("[data-interactive-background]")).toHaveCount(1);
  await expect(page.locator("[data-interactive-background] canvas.pixel-landscape")).toBeVisible();
  await expect(page.locator("[data-interactive-background] canvas.pixel-landscape")).toHaveAttribute("data-landscape", "portfolio");
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.goto("/community");
  await expect(page.locator("[data-interactive-background]")).toHaveCount(1);
  await expect(page.locator("[data-interactive-background] canvas.pixel-landscape")).toHaveAttribute("data-landscape", "community");
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});
