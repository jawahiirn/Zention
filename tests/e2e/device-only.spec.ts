import { expect, test } from "@playwright/test";

// The build that goes online before there is an API.
test.use({ baseURL: "http://localhost:5282" });

test("without a server, notes are kept on the device and nothing else is contacted", async ({ context }) => {
  const elsewhere: string[] = [];
  const watch = (url: string) => { if (!/^(https?|ws):\/\/localhost:5282\//.test(url) && !/^(blob|data):/.test(url)) elsewhere.push(url); };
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
