import { expect, test, type Page } from "@playwright/test";
import { DEVICE_ONLY } from "./ports";

test.use({ baseURL: DEVICE_ONLY });

async function newPage(page: Page, title: string) {
  await page.getByRole("button", { name: "New note" }).click();
  await page.getByRole("textbox", { name: "Title" }).fill(title);
}

test("a deleted page is in the trash, and can be put back", async ({ page }) => {
  await page.goto("/");
  await newPage(page, "Old plans");
  await page.getByRole("button", { name: "Delete" }).click();
  await page.getByRole("link", { name: "Trash" }).click();
  await page.reload();
  await page.getByRole("button", { name: "Put back Old plans" }).click();
  await expect(page.getByRole("textbox", { name: "Title" })).toHaveValue("Old plans");
  await expect(page.getByRole("link", { name: "Old plans" })).toBeVisible();
});
