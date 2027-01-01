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
    await page.getByRole("button", { name: "New page" }).click();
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

test("a theme and dark are chosen in Settings and stay after reloading", async ({ page }) => {
  await page.goto("/settings");
  await page.getByRole("button", { name: "Burgundy" }).click();
  await page.getByRole("button", { name: "Dark" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "burgundy");
  await expect(page.locator("html")).toHaveAttribute("data-mode", "dark");
  // The sheet and the ground behind it both take the theme, not only its name on the page.
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(36, 26, 28)");
  await expect(page.getByText("0 pages on this device.")).toBeVisible();
});

test("a page's icon is chosen from its menu and shown in the list", async ({ page }) => {
  await page.goto("/notes");
  await page.getByRole("button", { name: "New page" }).click();
  await page.getByRole("button", { name: "Page menu" }).click();
  await page.getByRole("menuitem", { name: "Change icon" }).click();
  await page.getByRole("button", { name: "Seed packet" }).click();
  await expect(page.getByRole("navigation", { name: "Sidebar" }).locator('[data-icon="packet"]')).toHaveCount(1);
});
