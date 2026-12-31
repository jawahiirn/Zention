import { expect, test } from "@playwright/test";
import { resolve } from "node:path";
import type { NotesCopy } from "../../packages/core/src/index.ts";
import { NOTES } from "./ports";

// Nothing in the app makes a copy yet, so this asks the core itself, loaded by the Notes dev server,
// for a copy of what is in a real browser's storage.
const core = `/@fs/${resolve("packages/core/src/index.ts").replaceAll("\\", "/")}`;
test.use({ baseURL: NOTES });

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
    return (await startCore({ name, apiUrl: null, modules: [] })).makeCopy();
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
