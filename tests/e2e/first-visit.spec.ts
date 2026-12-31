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
