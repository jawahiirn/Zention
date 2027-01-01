import { expect, test, type Page } from "@playwright/test";
import { DEVICE_ONLY } from "./ports";

test.use({ baseURL: DEVICE_ONLY });

async function newIdea(page: Page, title: string, words: string) {
  await page.getByRole("button", { name: "New page" }).click();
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
  await choose(page, "Done");
  await page.keyboard.press("Escape");
  await expect(stage).toHaveText("Done");
  await stage.click();
  await choose(page, "Shaping");
  await expect(page.getByRole("group", { name: "Stage" }).getByRole("button", { name: "Shaping" })).toHaveAttribute("aria-pressed", "true");
  await page.waitForTimeout(2000); // the change reaches the disk a moment later, longer on a busy computer
  await page.reload();
  await expect(stage).toHaveText("Shaping");
  await expect(page.getByLabel("Note text")).toContainText("Clay pots");
});

test("all ideas are in one place, by stage, and open their page", async ({ page }) => {
  await page.goto("/");
  await newIdea(page, "Balcony garden", "Herbs by the door");
  await newIdea(page, "Kitchen shelves", "Hooks under the shelf");
  await page.getByRole("button", { name: /^Stage:/ }).click();
  await choose(page, "Done");

  await page.getByRole("link", { name: /^Ideas/ }).click();
  await expect(page.getByRole("region", { name: "Spark" })).toContainText("Herbs by the door");
  await expect(page.getByText("Hooks under the shelf")).toHaveCount(0);
  await page.getByRole("button", { name: "Show 1 that is done" }).click();
  await expect(page.getByRole("region", { name: "Done" })).toContainText("Kitchen shelves");

  await page.getByRole("link", { name: /Herbs by the door/ }).click();
  await expect(page.getByRole("textbox", { name: "Title" })).toHaveValue("Balcony garden");
});

test("a stage changed on the Ideas page is changed in the page too", async ({ page }) => {
  await page.goto("/");
  await newIdea(page, "Balcony garden", "Herbs by the door");
  await page.getByRole("link", { name: /^Ideas/ }).click();
  await page.getByRole("button", { name: "Stage of Herbs by the door. Change stage" }).click();
  await page.getByRole("menuitemradio", { name: "Doing" }).click();
  await expect(page.getByRole("region", { name: "Doing" })).toContainText("Herbs by the door");
  await expect(page.getByRole("textbox", { name: "What changed?" })).toBeFocused();
  await page.keyboard.type("Bought the seeds");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("region", { name: "Doing" })).toContainText("Bought the seeds");
  await page.reload();
  await page.getByRole("link", { name: /Herbs by the door/ }).click();
  await expect(page.getByRole("button", { name: /^Stage:/ })).toHaveText("Doing");
});

/** In the open card of an idea. */
const choose = (page: Page, stage: string) => page.getByRole("group", { name: "Stage" }).getByRole("button", { name: stage }).click();

test("moving an idea asks what changed, and Esc skips it", async ({ page }) => {
  await page.goto("/");
  await newIdea(page, "Balcony garden", "Clay pots");
  const stage = page.getByRole("button", { name: /^Stage:/ });
  const why = page.getByRole("textbox", { name: "What changed?" });
  await stage.click();
  await choose(page, "Shaping");
  await expect(why).toBeFocused();
  await page.keyboard.type("Clay holds water longer");
  await page.keyboard.press("Enter");
  await expect(why).toHaveCount(0);
  await stage.click();
  await expect(page.getByLabel("Note text")).toContainText("How it got here");
  await expect(page.getByLabel("Note text")).toContainText("Clay holds water longer");
  await choose(page, "Doing");
  await expect(why).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(why).toHaveCount(0);
  await expect(stage).toHaveText("Doing");
  await expect(page.getByLabel("Note text")).toContainText("Clay pots");
});
