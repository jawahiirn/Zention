import type { Page } from "@playwright/test";

/** Moves the open page to the trash, from its menu. */
export async function trash(page: Page) {
  await page.getByRole("button", { name: "Page menu" }).click();
  await page.getByRole("menuitem", { name: "Move to trash" }).click();
}
