import { trash } from "./trash";
import { expect, test, type Page } from "@playwright/test";
import { DEVICE_ONLY } from "./ports";

test.use({ baseURL: DEVICE_ONLY });

async function newPage(page: Page, title: string) {
  const before = page.url();
  await page.getByRole("button", { name: "New page" }).click();
  await page.waitForURL((url) => url.href !== before);
  await expect(page.getByRole("textbox", { name: "Title" })).toHaveValue("");
  await page.getByRole("textbox", { name: "Title" }).fill(title);
}

test("a deleted page is in the trash, and can be put back", async ({ page }) => {
  await page.goto("/");
  await newPage(page, "Old plans");
  await trash(page);
  await page.getByRole("link", { name: "Trash" }).click();
  await page.reload();
  await page.getByRole("button", { name: "Put back Old plans" }).click();
  await expect(page.getByRole("textbox", { name: "Title" })).toHaveValue("Old plans");
  await expect(page.getByRole("link", { name: "Old plans" })).toBeVisible();
});

test("a page inside another folds with it, and goes to the trash and back with it", async ({ page }) => {
  await page.goto("/");
  await newPage(page, "Garden");
  await page.getByRole("button", { name: "Page menu" }).click();
  await page.getByRole("menuitem", { name: "Add a page inside" }).click();
  await page.getByRole("textbox", { name: "Title" }).fill("Watering");
  const child = page.getByRole("link", { name: "Watering" });
  await page.getByRole("button", { name: "Hide pages inside Garden" }).click();
  await expect(child).toHaveCount(0);
  await page.getByRole("button", { name: "Show pages inside Garden" }).click();
  await expect(child).toBeVisible();

  await page.getByRole("region", { name: "Pages" }).getByRole("link", { name: "Garden" }).click();
  await trash(page);
  await expect(child).toHaveCount(0);
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(child).toBeVisible();
});

test("a page can be moved inside another, and back to the top", async ({ page }) => {
  await page.goto("/");
  await newPage(page, "Garden");
  await newPage(page, "Seeds");
  const move = async (to: string) => {
    await page.getByRole("button", { name: "Page menu" }).click();
    await page.getByRole("menuitem", { name: "Move to…" }).click();
    await page.getByRole("dialog").getByRole("button", { name: to }).click();
  };
  await move("Garden");
  await expect(page.getByRole("button", { name: "Hide pages inside Garden" })).toBeVisible();
  await move("The top");
  await expect(page.getByRole("button", { name: /pages inside Garden/ })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Seeds" })).toBeVisible();
});

test("a favourite page is listed at the top", async ({ page }) => {
  await page.goto("/");
  await newPage(page, "Reading list");
  const choose = async (name: string) => {
    await page.getByRole("button", { name: "Page menu" }).click();
    await page.getByRole("menuitem", { name }).click();
  };
  await choose("Add to favourites");
  const favourites = page.getByRole("region", { name: "Favourites" });
  await expect(favourites.getByRole("link", { name: "Reading list" })).toBeVisible();
  await choose("Remove from favourites");
  await expect(favourites).toHaveCount(0);
});

test("a page has a drawn cover, which can be changed or taken off", async ({ page }) => {
  await page.goto("/");
  await newPage(page, "Kitchen shelves");
  const cover = page.locator("article [data-slot=cover]");
  await expect(cover).toBeVisible();
  const choose = async (name: string) => {
    await page.getByRole("button", { name: "Page menu" }).click();
    await page.getByRole("menuitem", { name: "Change cover" }).click();
    await page.getByRole("dialog").getByRole("button", { name }).click();
  };
  await choose("Train window");
  await page.reload();
  await expect(cover).toHaveAttribute("data-scene", "window");
  await choose("No cover");
  await expect(cover).toHaveCount(0);
});

test("Ctrl K finds a page by its words, and opens it", async ({ page }) => {
  await page.goto("/");
  await newPage(page, "Seeds to order");
  await page.getByLabel("Note text").click();
  await page.keyboard.type("Basil and parsley");
  await newPage(page, "Reading list");
  await page.keyboard.press("Control+k");
  await page.getByRole("searchbox", { name: "Search for" }).fill("parsley");
  await expect(page.getByRole("list", { name: "Found" })).toContainText("Seeds to order");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("textbox", { name: "Title" })).toHaveValue("Seeds to order");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("the cover grows with the page's ideas", async ({ page }) => {
  await page.goto("/");
  await newPage(page, "Balcony garden");
  const cover = page.locator("article [data-slot=cover]");
  await expect(cover).toHaveAttribute("data-growth", "1");
  await page.getByRole("button", { name: "Idea", exact: true }).click();
  await page.waitForTimeout(100);
  await page.keyboard.type("Clay pots");
  await expect(cover).toHaveAttribute("data-growth", "0");
  await page.getByRole("button", { name: /^Stage:/ }).click();
  await page.getByRole("group", { name: "Stage" }).getByRole("button", { name: "Done" }).click();
  await expect(cover).toHaveAttribute("data-growth", "2");
});
