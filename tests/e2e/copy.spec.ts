import { expect, test } from "@playwright/test";
import { resolve } from "node:path";
import type { NotesCopy } from "../../packages/core/src/index.ts";
import { API, NOTES } from "./ports";

// Nothing in the app makes a copy yet, so this asks the core itself, loaded by the Notes dev server,
// for a copy of what is in a real browser's storage.
const core = `/@fs/${resolve("packages/core/src/index.ts").replaceAll("\\", "/")}`;
test.use({ baseURL: NOTES });

test("after the browser is emptied, the file brings every note back, once however often", async ({ page }) => {
  // No server, or it would give the note back before the file does.
  await page.route(`${API}/**`, (route) => route.abort());
  await page.goto("/");
  await page.getByRole("button", { name: "New note" }).click();
  await page.getByRole("textbox", { name: "Title" }).fill("Saved from the fire");
  await page.getByLabel("Note text").click();
  await page.keyboard.type("Words to bring back");
  const id = page.url().split("/").pop()!;
  const run = (work: string, text = "") => page.evaluate(async ({ core, work, text }) => {
    const { startCore } = await import(/* @vite-ignore */ core);
    const [{ name }] = (await indexedDB.databases()).filter((db) => !db.name!.includes(":"));
    const opened = await startCore({ name, server: null, modules: [] });
    if (work === "make") return JSON.stringify(await opened.makeCopy());
    const { copy, missing } = await opened.readCopy(text);
    if (work === "restore") await opened.restoreCopy(copy);
    return String(missing.length);
  }, { core, work, text });
  await expect(async () => expect(await run("make")).toContain("Saved from the fire")).toPass();
  await page.waitForTimeout(500); // the text is written to the device a moment after typing
  const file = await run("make");

  // Away from the app, so nothing holds its storage, then empty it.
  await page.goto(`/@fs/${resolve("packages/core/package.json").replaceAll("\\", "/")}`);
  await page.evaluate(async () => {
    localStorage.clear();
    for (const { name } of await indexedDB.databases()) await new Promise((done) => { indexedDB.deleteDatabase(name!).onsuccess = done; });
  });
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Saved from the fire" })).toHaveCount(0);
  expect(Number(await run("restore", file))).toBeGreaterThan(0);
  expect(await run("restore", file)).toBe("0");
  await page.goto(`/notes/${id}`);
  await expect(page.getByRole("textbox", { name: "Title" })).toHaveValue("Saved from the fire");
  await expect(page.getByLabel("Note text")).toContainText("Words to bring back");
  expect((await page.getByLabel("Note text").innerText()).match(/Words to bring back/g)).toHaveLength(1);
});

test("one file holds every note: its row, deleted or not, and its text", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "New note" }).click();
  await page.getByRole("textbox", { name: "Title" }).fill("Kept in a copy");
  await page.getByLabel("Note text").click();
  await page.keyboard.type("Words worth keeping");
  const id = page.url().split("/").pop()!;
  await page.getByRole("button", { name: "New note" }).click();
  await page.getByRole("textbox", { name: "Title" }).fill("Thrown away");
  await page.getByRole("button", { name: "Delete" }).click();

  // A second core on the same storage, as a freshly opened app would be, with no module running.
  const make = () => page.evaluate(async ({ core }) => {
    const { startCore } = await import(/* @vite-ignore */ core);
    const [{ name }] = (await indexedDB.databases()).filter((db) => !db.name!.includes(":"));
    return (await startCore({ name, server: null, modules: [] })).makeCopy();
  }, { core }) as Promise<NotesCopy>;

  await expect(async () => {
    const copy = await make();
    expect(copy).toMatchObject({ app: "zention", format: 1 });
    expect(copy.rows["notes.items"]).toEqual(expect.arrayContaining([
      expect.objectContaining({ id, title: "Kept in a copy", deleted: false }),
      expect.objectContaining({ title: "Thrown away", deleted: true }),
    ]));
    expect(Buffer.from(copy.docs[id], "base64").toString()).toContain("Words worth keeping");
    expect(Object.keys(copy).sort()).toEqual(["app", "docs", "format", "madeAt", "rows"]);
  }).toPass();
});
