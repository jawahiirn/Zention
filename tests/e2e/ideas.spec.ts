import { expect, test, type Page } from "@playwright/test";
import { DEVICE_ONLY } from "./ports";

test.use({ baseURL: DEVICE_ONLY });

async function newIdea(page: Page, title: string, words: string) {
  await page.getByRole("button", { name: "New note" }).click();
  await page.getByRole("textbox", { name: "Title" }).fill(title);
  await page.getByRole("button", { name: "Idea", exact: true }).click();
  // The cursor reaches the new block a moment after it shows.
  await expect(page.locator("[data-slate-node=element]", { has: page.getByRole("button", { name: /^Stage:/ }) }).last()).toBeVisible();
  await page.waitForTimeout(100);
  await page.keyboard.type(words);
}

test("an idea's stage can be chosen from a menu, forward or back", async ({ page }) => {
  await page.goto("/");
  await newIdea(page, "Balcony", "Clay pots");
  const stage = page.getByRole("button", { name: /^Stage:/ });
  await stage.click();
  await page.getByRole("menuitemradio", { name: "Done" }).click();
  await expect(stage).toHaveText("Done");
  await stage.click();
  await page.getByRole("menuitemradio", { name: "Shaping" }).click();
  await page.reload();
  await expect(stage).toHaveText("Shaping");
  await expect(page.getByLabel("Note text")).toContainText("Clay pots");
});
