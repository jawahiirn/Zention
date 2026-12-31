import { expect, test } from "@playwright/test";
import { DEVICE_ONLY } from "./ports";

// The build that goes online before there is an API.
test.use({ baseURL: DEVICE_ONLY });

test("without a server, notes are kept on the device and nothing else is contacted", async ({ context }) => {
  const elsewhere: string[] = [];
  const watch = (url: string) => { if (!url.startsWith(`${DEVICE_ONLY}/`) && !url.startsWith(`${DEVICE_ONLY.replace("http", "ws")}/`) && !/^(blob|data):/.test(url)) elsewhere.push(url); };
  context.on("request", (r) => watch(r.url()));
  const page = await context.newPage();
  page.on("websocket", (ws) => watch(ws.url()));
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(String(e)));

  await page.goto("/");
  await expect(page.getByRole("status")).toHaveText("Saved on this device only");
  await page.getByRole("button", { name: "New note" }).click();
  await page.getByRole("textbox", { name: "Title" }).fill("Kept here");
  const text = page.getByLabel("Note text");
  await text.click();
  await page.keyboard.type("Typed without a server");

  const second = await context.newPage();
  await second.goto(page.url());
  await expect(second.getByLabel("Note text")).toContainText("Typed without a server");
  await text.click();
  await page.keyboard.press("Control+End");
  await page.keyboard.type(" and shared");
  await expect(second.getByLabel("Note text")).toContainText("and shared");

  await page.waitForTimeout(4000); // longer than one sync interval
  await page.reload();
  await expect(page.getByRole("textbox", { name: "Title" })).toHaveValue("Kept here");
  await expect(page.getByLabel("Note text")).toContainText("Typed without a server and shared");
  await expect(page.getByRole("status")).toHaveText("Saved on this device only");
  expect(elsewhere).toEqual([]);
  expect(errors).toEqual([]);
});

test.describe("on a touch screen", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 800 } });

  test("buttons are 48px high", async ({ page }) => {
    await page.goto("/");
    const tall = async (...names: (string | RegExp)[]) => {
      for (const name of names) {
        const box = await page.getByRole("button", { name, exact: true }).boundingBox();
        expect(box!.height, String(name)).toBeGreaterThanOrEqual(48);
      }
    };
    // The list: the new note starts from the bar at the bottom. The note then fills the screen.
    await tall("New note");
    await page.getByRole("button", { name: "New note" }).tap();
    await page.getByRole("button", { name: "Idea" }).tap();
    await tall("Delete", "Idea", /^Stage:/);
    await page.getByRole("link", { name: "‹ Notes" }).tap();
    await expect(page.getByRole("link", { name: "Untitled" })).toBeVisible();
  });
});

test("between a phone and a desktop the sidebar is folded away, and opens over the page", async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 800 });
  await page.goto("/");
  const newNote = page.getByRole("button", { name: "New note" });
  await expect(newNote).toBeHidden();
  await page.getByRole("button", { name: "Menu" }).click();
  await newNote.click();
  await expect(page.getByRole("textbox", { name: "Title" })).toBeVisible();
  await expect(newNote).toBeHidden();
});

test("a deleted note can be brought back with Undo", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "New note" }).click();
  await page.getByRole("textbox", { name: "Title" }).fill("Brought back");
  await page.getByRole("button", { name: "Delete" }).click();
  await expect(page.getByRole("link", { name: "Brought back" })).toHaveCount(0);
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByRole("textbox", { name: "Title" })).toHaveValue("Brought back");
  await expect(page.getByRole("link", { name: "Brought back" })).toBeVisible();
});
