import { expect, test } from "@playwright/test";
import { resolve } from "node:path";
import type { NotesCopy } from "../../packages/core/src/index.ts";
import { NOTES } from "./ports";

// Signing in cannot be done here, so this asks the core for the move itself, in a real browser.
const core = `/@fs/${resolve("packages/core/src/index.ts").replaceAll("\\", "/")}`;
test.use({ baseURL: NOTES });

test("notes written before signing in move into the workspace once, ready to be sent", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "New page" }).click();
  await page.getByRole("textbox", { name: "Title" }).fill("From before");
  await page.getByLabel("Note text").click();
  await page.keyboard.type("Written signed out");
  const id = page.url().split("/").pop()!;
  await page.waitForTimeout(500); // text reaches the disk a moment after each key

  const move = () => page.evaluate(async ({ core }) => {
    const { moveNotes, startCore } = await import(/* @vite-ignore */ core);
    const from = (await indexedDB.databases()).map((db) => db.name!).find((n) => !n.includes(":") && !n.endsWith("-ws"))!;
    await moveNotes(from, `${from}-ws`);
    return (await startCore({ name: `${from}-ws`, server: null, modules: [] })).makeCopy();
  }, { core }) as Promise<NotesCopy>;

  for (const copy of [await move(), await move()]) {
    // Other tests' notes reach this page from the stand-in server, so only our own is looked at.
    expect(copy.rows["notes.items"]!.filter((row) => row.id === id)).toEqual([expect.objectContaining({ title: "From before", deleted: false })]);
    expect(Buffer.from(copy.docs[id]!, "base64").toString()).toContain("Written signed out");
  }
});
