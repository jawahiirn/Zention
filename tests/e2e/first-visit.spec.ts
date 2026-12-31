import { expect, test } from "@playwright/test";
import { DEVICE_ONLY } from "./ports";

test.use({ baseURL: DEVICE_ONLY });

test("with no page yet, a starter makes one that already has its first idea", async ({ page }) => {
  await page.goto("/notes");
  await expect(page.getByRole("heading", { name: "Start with one page" })).toBeVisible();
  await page.getByRole("button", { name: /Collect ideas/ }).click();
  await expect(page.getByLabel("Note text").getByRole("button", { name: /Spark/ })).toHaveCount(1);
  await page.reload();
  await expect(page.getByLabel("Note text").getByRole("button", { name: /Spark/ })).toHaveCount(1);
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 800 } });

  test("the bar goes to Pages, Search and You, and the list offers the last page again", async ({ page }) => {
    await page.goto("/notes");
    await page.getByRole("button", { name: "New note" }).click();
    await page.getByRole("textbox", { name: "Title" }).fill("Balcony");
    await page.getByRole("link", { name: "‹ Pages" }).click();
    await expect(page.getByRole("link", { name: /Continue writing/ })).toContainText("Balcony");
    await page.getByRole("button", { name: "Search", exact: true }).click();
    await expect(page.getByRole("searchbox", { name: "Search for" })).toBeVisible();
    await page.keyboard.press("Escape");
    await page.getByRole("link", { name: "You" }).click();
    await expect(page.getByRole("link", { name: "Trash" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Settings" })).toBeVisible();
  });
});
