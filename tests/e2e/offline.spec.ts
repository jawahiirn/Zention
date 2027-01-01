import { chromium, expect, test, type BrowserContext, type Page, type WebSocketRoute } from "@playwright/test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { API, APP, NOTES } from "./ports";

/** Every test shares one server, so names must not repeat. */
/** The stand-in's one workspace, the same the app uses. */
const SYNC = `${API}/v1/workspaces/dev/sync`;

const unique = (name: string) => `${name} ${Math.random().toString(36).slice(2, 8)}`;

/** Playwright's offline switch leaves open WebSockets alone, so close those too. */
async function network(context: BrowserContext) {
  let offline = false;
  const open = new Set<WebSocketRoute>();
  await context.routeWebSocket(new RegExp(new URL(API).host), (ws) => {
    if (offline) return void ws.close();
    ws.connectToServer();
    open.add(ws);
  });
  return async (next: boolean) => {
    offline = next;
    await context.setOffline(next);
    if (next) { for (const ws of open) await ws.close().catch(() => {}); open.clear(); }
  };
}
const status = (page: Page) => page.getByRole("status");
const title = (page: Page) => page.getByRole("textbox", { name: "Title" });
const text = (page: Page) => page.getByLabel("Note text");
const start = async (page: Page) => { await page.goto("/notes"); await expect(status(page)).toHaveText("All changes synced"); };
async function newNote(page: Page, name: string) {
  const before = page.url();
  await page.getByRole("button", { name: "New page" }).click();
  await expect.poll(() => page.url()).not.toBe(before);
  await title(page).fill(name);
}
async function serverRows(id: string) {
  const found = [];
  for (let cursor: string | null = null; ; ) {
    const res = await fetch(`${SYNC}/pull`, { method: "POST", body: JSON.stringify({ cursors: { "notes.items": cursor } }) });
    const page = (await res.json()).collections["notes.items"];
    found.push(...page.rows.filter((r: { id: string }) => r.id === id));
    cursor = page.next;
    if (!page.more) return found;
  }
}
const idOf = (page: Page) => page.url().split("/").pop()!;
const failOnErrors = (page: Page, errors: string[]) => page.on("pageerror", (e) => errors.push(String(e)));

test("offline work survives closing the browser and reaches another device exactly once", async ({ browser }) => {
  const name = unique("Written offline");
  const dir = mkdtempSync(join(tmpdir(), "zention-profile-"));
  const launch = () => chromium.launchPersistentContext(dir, { channel: process.env.BROWSER_CHANNEL ?? "chrome", baseURL: APP });
  try {
    let context = await launch();
    let setOffline = await network(context);
    let page = await context.newPage();
    await start(page);
    await page.evaluate(() => navigator.serviceWorker.ready);
    await setOffline(true);
    await newNote(page, name);
    await text(page).click();
    await page.keyboard.type("First line");
    await page.getByRole("button", { name: "Idea", exact: true }).click();
    await page.keyboard.type("A custom block");
    await page.getByRole("button", { name: /^Stage: Spark/ }).click();
    await page.getByRole("group", { name: "Stage" }).getByRole("button", { name: "Shaping" }).click();
    await page.keyboard.press("Escape");
    await expect(status(page)).toContainText("Offline");
    const url = page.url();
    const id = idOf(page);
    await page.waitForTimeout(500);
    await context.close();

    context = await launch();
    setOffline = await network(context);
    await setOffline(true);
    page = await context.newPage();
    await page.goto(url); // the app itself must also open offline
    await expect(title(page)).toHaveValue(name);
    await expect(text(page)).toContainText("First line");
    await expect(page.getByRole("button", { name: /^Stage: Shaping/ })).toBeVisible();
    await page.goto("/notes"); // the note is closed, its text must still be sent
    await expect(status(page)).toContainText("to send");
    await setOffline(false);
    await expect(status(page)).toHaveText("All changes synced");

    const other = await browser.newContext();
    const device2 = await other.newPage();
    await start(device2);
    await device2.goto(`/notes/${id}`);
    await expect(title(device2)).toHaveValue(name);
    await expect(text(device2)).toContainText("First line");
    await expect(text(device2)).toContainText("A custom block");
    await expect(device2.getByRole("button", { name: /^Stage:/ })).toHaveCount(1);
    await expect(device2.getByRole("link", { name: name })).toHaveCount(1);
    expect(await serverRows(id)).toHaveLength(1);
    await context.close();
  } finally {
    // Windows can hold the profile for a while after Chrome closes. It is only a temp folder.
    try { rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { console.warn(`Left behind: ${dir}`); }
  }
});

test("two devices edit the same note offline and both edits are kept", async ({ browser }) => {
  const renamed = unique("Renamed by B");
  const [c1, c2] = [await browser.newContext(), await browser.newContext()];
  const [off1, off2] = [await network(c1), await network(c2)];
  const [a, b] = [await c1.newPage(), await c2.newPage()];
  await start(a);
  await newNote(a, "Shared");
  await text(a).click();
  await a.keyboard.type("middle");
  await expect(status(a)).toHaveText("All changes synced");
  await start(b);
  await b.goto(a.url());
  await expect(text(b)).toContainText("middle");

  await off1(true); await off2(true);
  await text(a).click(); await a.keyboard.press("Control+Home"); await a.keyboard.type("start ");
  await text(b).click(); await b.keyboard.press("Control+End"); await b.keyboard.type(" end");
  await title(b).fill(renamed);
  await off1(false); await off2(false);
  for (const page of [a, b]) {
    await expect(text(page)).toContainText("start middle end");
    await expect(title(page)).toHaveValue(renamed);
  }
});

test("two tabs offline lose nothing, even when both close", async ({ browser }) => {
  const one = unique("From tab one");
  const two = unique("From tab two");
  const context = await browser.newContext();
  const setOffline = await network(context);
  const [a, b] = [await context.newPage(), await context.newPage()];
  await start(a); await start(b);
  await a.evaluate(() => navigator.serviceWorker.ready);
  await setOffline(true);
  await newNote(a, one);
  await newNote(b, two);
  await text(b).click(); await b.keyboard.type("text from tab two");
  const idB = idOf(b), idA = idOf(a);
  await expect(a.getByRole("link", { name: two })).toBeVisible(); // tabs see each other
  await b.waitForTimeout(500);
  await a.close(); await b.close();

  const c = await context.newPage();
  await c.goto("/notes");
  await expect(c.getByRole("link", { name: one })).toHaveCount(1);
  await expect(c.getByRole("link", { name: two })).toHaveCount(1);
  await setOffline(false);
  await expect(status(c)).toHaveText("All changes synced");
  expect([await serverRows(idA), await serverRows(idB)].map((r) => r.length)).toEqual([1, 1]);
  const other = await (await browser.newContext()).newPage();
  await start(other);
  await other.goto(`/notes/${idB}`);
  await expect(text(other)).toContainText("text from tab two");
});

test("a reply lost on the way back does not repeat the change", async ({ browser }) => {
  const name = unique("Sent twice");
  const context = await browser.newContext();
  const page = await context.newPage();
  await start(page);
  let lost = 0;
  await context.route("**/sync/push", async (route) => {
    if (lost++ < 2) { await route.fetch(); await route.abort(); } else await route.continue();
  });
  await newNote(page, name);
  await expect.poll(() => lost).toBeGreaterThan(2);
  await expect(status(page)).toHaveText("All changes synced");
  expect(await serverRows(idOf(page))).toMatchObject([{ title: name }]);
});

test("a change the server refuses is replaced by the server's row, and said", async ({ page }) => {
  await start(page);
  await newNote(page, "Before");
  await expect(status(page)).toHaveText("All changes synced");
  await page.route("**/sync/push", async (route) => {
    const { ops } = route.request().postDataJSON();
    const { key: id, at } = ops[0];
    // Stamped like the refused change, so a late pull of the older real row does not replace it.
    const row = { id, title: "The server's", createdAt: 1, deleted: false, _at: { title: at, createdAt: at, deleted: at } };
    await route.fulfill({ json: { results: ops.map((op: { opId: string }) => ({ opId: op.opId, status: "refused", code: "invalid", row })) } });
  });
  await title(page).fill("Not allowed");
  await expect(title(page)).toHaveValue("The server's");
  await expect(status(page)).toHaveText("Some changes were not saved to the server");
  await page.reload();
  await expect(title(page)).toHaveValue("The server's");
});

test("a device with its clock an hour ahead is corrected, and its changes arrive", async ({ page }) => {
  await page.clock.install({ time: Date.now() + 60 * 60_000 });
  // The first request fails to be answered, so the first change is stamped with the wrong time.
  let cut = true;
  await page.route("**/sync/**", (route) => (cut ? route.abort() : route.continue()));
  await page.goto("/notes");
  await newNote(page, "From the future");
  await expect(status(page)).toContainText("Offline");
  cut = false;
  await expect(status(page)).toHaveText("All changes synced", { timeout: 20_000 });
  const [row] = await serverRows(idOf(page));
  expect(row.title).toBe("From the future");
  expect(parseInt(row._at.title, 36)).toBeLessThan(Date.now() + 60_000);
});

test("text stays unsent until the server says it has stored it", async ({ page }) => {
  // The server's answers to "store this" are held back.
  let hold = true;
  await page.routeWebSocket(new RegExp(new URL(API).host), (ws) => {
    const server = ws.connectToServer();
    server.onMessage((message) => { if (!hold || !Buffer.from(message).includes('"stored"')) ws.send(message); });
  });
  await page.goto("/notes");
  await newNote(page, "Waiting for the disk");
  await text(page).click();
  await page.keyboard.type("Not safe yet");
  await expect(status(page)).toContainText("Sending 1");
  hold = false;
  await expect(status(page)).toHaveText("All changes synced", { timeout: 20_000 });
});

test("text of a page made while the server is away is sent soon after its row", async ({ page }) => {
  // Requests fail, while the live connection stays up.
  let cut = false;
  await page.route("**/sync/**", (route) => (cut ? route.abort() : route.continue()));
  await start(page);
  cut = true;
  await newNote(page, "Row comes later");
  await text(page).click();
  await page.keyboard.type("Text waits for it");
  await page.waitForTimeout(8_000); // refused several times by now, and waiting longer each time
  cut = false;
  await page.evaluate(() => window.dispatchEvent(new Event("online")));
  await expect(status(page)).toHaveText("All changes synced", { timeout: 6_000 });
});

test("the notes module runs with only the core", async ({ page }) => {
  const errors: string[] = [];
  failOnErrors(page, errors);
  await page.goto(NOTES);
  await newNote(page, "Alone");
  await text(page).click();
  await page.keyboard.type("Works by itself");
  await page.getByRole("button", { name: "Heading" }).click();
  await page.keyboard.type("A heading");
  await page.getByRole("button", { name: "Quote" }).click();
  await page.keyboard.type("A quote");
  await expect(text(page).locator("h2")).toHaveText("A heading");
  await expect(text(page).locator("blockquote")).toHaveText("A quote");
  // No shell around it: the only way about is the page's own.
  await expect(page.getByRole("navigation")).toHaveAccessibleName("Where this page is");
  await page.waitForTimeout(300); // text reaches the disk a moment after each key
  await page.reload();
  await expect(title(page)).toHaveValue("Alone");
  await expect(text(page)).toContainText("Works by itself");
  expect(errors).toEqual([]);
});

test("a theme colour reaches the shared components", async ({ page }) => {
  await start(page);
  const button = page.getByRole("button", { name: "New page" });
  await page.emulateMedia({ colorScheme: "light" });
  await page.evaluate(() => document.documentElement.style.setProperty("--zen-primary", "rgb(120, 40, 160)"));
  await expect(button).toHaveCSS("background-color", "rgb(120, 40, 160)");
});

test("opening more tabs while changes pour in does not stop syncing", async ({ browser }) => {
  const context = await browser.newContext();
  const first = await context.newPage();
  await start(first);
  const id = `feed-${crypto.randomUUID()}`;
  let n = 0;
  const send = () => fetch(`${SYNC}/push`, {
    method: "POST",
    body: JSON.stringify({ ops: [{ opId: `${n}`, collection: "notes.items", key: id, at: `${Date.now().toString(36).padStart(9, "0")}-0000-feed`, fields: { title: `${id} ${++n}`, createdAt: Date.now(), deleted: false } }] }),
  });
  const feed = setInterval(() => void send(), 60);
  try {
    for (let i = 0; i < 4; i++) await start(await context.newPage());
  } finally { clearInterval(feed); }
  await new Promise((r) => setTimeout(r, 100));
  await send();
  for (const page of context.pages()) await expect(page.getByRole("link", { name: `${id} ${n}`, exact: true })).toHaveCount(1);
});
