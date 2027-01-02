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

test("the logo is black, and white in dark mode", async ({ page }) => {
  const square = page.locator('[data-slot="logo"] rect').first();
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/notes");
  await expect(square).toHaveCSS("fill", "rgb(0, 0, 0)");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(square).toHaveCSS("fill", "rgb(255, 255, 255)");
});

test("the browser tab's logo follows the device, until a mode is chosen in Settings", async ({ page }) => {
  const shown = () => page.evaluate(() => [...document.querySelectorAll<HTMLLinkElement>('link[rel="icon"]')]
    .filter((icon) => matchMedia(icon.media).matches).map((icon) => icon.getAttribute("href")));
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/settings");
  expect(await shown()).toEqual(["/tab.svg"]);
  await page.getByRole("button", { name: "Dark" }).click();
  await expect.poll(shown).toEqual(["/tab-dark.svg"]);
  await page.reload();
  await expect.poll(shown).toEqual(["/tab-dark.svg"]);
  await page.getByRole("button", { name: "Device" }).click();
  await expect.poll(shown).toEqual(["/tab.svg"]);
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 800 } });

  test("the bar goes to Pages, Search and You, and the list offers the last page again", async ({ page }) => {
    await page.goto("/notes");
    await page.getByRole("button", { name: "New page" }).click();
    await page.getByRole("textbox", { name: "Title" }).fill("Balcony");
    await page.getByRole("main").getByRole("link", { name: "Pages" }).click();
    await expect(page.getByRole("link", { name: /Continue writing/ })).toContainText("Balcony");
    await page.getByRole("button", { name: "Search", exact: true }).click();
    await expect(page.getByRole("searchbox", { name: "Search for" })).toBeVisible();
    await page.keyboard.press("Escape");
    await page.getByRole("link", { name: "You" }).click();
    await expect(page.getByRole("link", { name: "Trash" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Settings" })).toBeVisible();
  });

  test("the bar's buttons are circles of one size, and its highlight moves to the one you go to", async ({ page }) => {
    await page.goto("/notes");
    const bar = page.getByRole("navigation", { name: "Main" });
    const places = [bar.getByRole("link", { name: "Pages" }), bar.getByRole("button", { name: "Search" }), bar.getByRole("link", { name: "You" }), bar.getByRole("button", { name: "New page" })];
    const boxes = await Promise.all(places.map(async (p) => (await p.boundingBox())!));
    expect(new Set(boxes.flatMap((b) => [b.width, b.height])).size).toBe(1);
    // How far the highlight's middle is from the middle of a place.
    const off = (i: number) => bar.evaluate((el, x) => {
      const mark = getComputedStyle(el, "::before");
      return Math.abs(el.getBoundingClientRect().left + el.clientLeft + parseFloat(mark.left) + parseFloat(mark.translate) + parseFloat(mark.width) / 2 - x);
    }, boxes[i].x + boxes[i].width / 2);
    await expect.poll(() => off(0)).toBeLessThan(1);
    await places[2].click();
    await expect.poll(() => off(2)).toBeLessThan(1);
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
  await expect(page.getByText("0 pages, only on this device.")).toBeVisible();
});

test("a page's icon is chosen from its menu and shown in the list", async ({ page }) => {
  await page.goto("/notes");
  await page.getByRole("button", { name: "New page" }).click();
  await page.getByRole("button", { name: "Page menu" }).click();
  await page.getByRole("menuitem", { name: "Change icon" }).click();
  await page.getByRole("button", { name: "Seed packet" }).click();
  await expect(page.getByRole("navigation", { name: "Sidebar" }).locator('[data-icon="packet"]')).toHaveCount(1);
});
