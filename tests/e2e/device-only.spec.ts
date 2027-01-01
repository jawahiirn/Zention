import { trash } from "./trash";
import { expect, test } from "@playwright/test";
import { DEVICE_ONLY } from "./ports";
import { readFile } from "node:fs/promises";

const text = async (file: { path(): Promise<string> }) => readFile(await file.path(), "utf8");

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
  await page.getByRole("button", { name: "New page" }).click();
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
    await tall("New page");
    await page.getByRole("button", { name: "New page" }).tap();
    await page.getByRole("button", { name: "Idea" }).tap();
    await tall("Page menu", "Idea", /^Stage:/);
    await page.getByRole("main").getByRole("link", { name: "Pages" }).tap();
    await expect(page.getByRole("link", { name: "Untitled", exact: true })).toBeVisible();
  });
});

test("between a phone and a desktop the sidebar is folded away, and opens over the page", async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 800 });
  await page.goto("/");
  // The header stays, whatever the sidebar does.
  await expect(page.getByRole("button", { name: "New page" })).toBeVisible();
  const trash = page.getByRole("link", { name: "Trash" });
  await expect(trash).toBeHidden();
  await page.getByRole("button", { name: "Menu" }).click();
  await trash.click();
  await expect(page.getByRole("heading", { name: "Trash" })).toBeVisible();
  await expect(trash).toBeHidden();
});

test("Settings saves a copy of the notes as a file, and says when", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "New page" }).click();
  await page.getByRole("textbox", { name: "Title" }).fill("In the file");
  await page.getByRole("link", { name: "Settings" }).click();
  await expect(page.getByText("You have not saved a copy yet.")).toBeVisible();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Save a copy" }).click();
  const file = await download;
  expect(file.suggestedFilename()).toMatch(/^zention-notes-\d{4}-\d{2}-\d{2}\.json$/);
  expect(await text(file)).toContain("In the file");
  await expect(page.getByText(/^Last copy saved /)).toBeVisible();
});

test("Open a copy lists what would come back, and refuses another file", async ({ page }) => {
  await page.goto("/settings");
  const open = (contents: string) => page.getByLabel("Copy file").setInputFiles({ name: "copy.json", mimeType: "application/json", buffer: Buffer.from(contents) });
  await open("not a copy");
  await expect(page.getByRole("alert")).toHaveText("This file is damaged, or it is not a Zention copy.");
  await open(JSON.stringify({ app: "zention", format: 1, madeAt: "2027-01-01T10:00:00Z", docs: {}, rows: { "notes.items": [{ id: "old-one", _at: { title: "1", createdAt: "1", deleted: "1" }, title: "From last week", createdAt: 1, deleted: false }] } }));
  await expect(page.getByRole("dialog")).toContainText("1 page comes back");
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(page.getByRole("link", { name: "From last week" })).toHaveCount(0);
  await open(JSON.stringify({ app: "zention", format: 1, madeAt: "2027-01-01T10:00:00Z", docs: {}, rows: { "notes.items": [{ id: "old-one", _at: { title: "1", createdAt: "1", deleted: "1" }, title: "From last week", createdAt: 1, deleted: false }] } }));
  await page.getByRole("button", { name: "Bring back 1 page" }).click();
  await expect(page.getByRole("link", { name: "From last week" })).toBeVisible();
});

test("a deleted note can be brought back with Undo", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "New page" }).click();
  await page.getByRole("textbox", { name: "Title" }).fill("Brought back");
  await trash(page);
  await expect(page.getByRole("link", { name: "Brought back" })).toHaveCount(0);
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByRole("textbox", { name: "Title" })).toHaveValue("Brought back");
  await expect(page.getByRole("link", { name: "Brought back" })).toBeVisible();
});
