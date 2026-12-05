import { test, expect } from "@playwright/test";

test("typing test is absent on phones but remains available on desktop", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.getByRole("button", { name: /Typing Test/ })).toHaveCount(0);
  await page.keyboard.press("Alt+j");
  await expect(page.locator("dialog[data-typing-dialog]")).toHaveCount(0);

  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(page.getByRole("button", { name: /Typing Test/ })).toBeVisible();
  await page.keyboard.press("Alt+j");
  await expect(page.locator("dialog[data-typing-dialog]")).toBeVisible();
});

test("typing test remains available in the mobile navigation menu on tablet widths", async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 900 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  await expect(page.getByRole("button", { name: /Typing Test/ })).toBeVisible();
});
