import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { z } from "zod";
import { CoreProvider, ModuleNavItems, ModulePage, ModuleRoute, createCore, defineAction, defineModule, type ModuleDef } from "../../packages/core/src/index.ts";

beforeEach(() => { vi.spyOn(console, "error").mockImplementation(() => {}); });
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

const data = { collection: vi.fn(), openDoc: vi.fn(), status: () => ({ online: true, waiting: 0, error: null }), onStatus: () => () => {} };
const source = (def: Partial<ModuleDef> & { id: string }, load?: () => Promise<{ default: ModuleDef }>) => ({
  id: def.id, title: def.id, load: load ?? (async () => ({ default: defineModule({ title: def.id, coreVersion: 1, ...def }) })),
});
const show = (core: ReturnType<typeof createCore>) =>
  render(<CoreProvider core={core}>{core.modules().map((m) => <ModulePage key={m.id} id={m.id} />)}</CoreProvider>);

test("a module that crashes, cannot load, or needs another core leaves the rest working", async () => {
  const core = createCore(data as never, [
    source({ id: "good", Page: () => <p>good page</p> }),
    source({ id: "crashes", Page: () => { throw new Error("boom"); } }),
    source({ id: "missing" }, async () => { throw new Error("download failed"); }),
    source({ id: "future", coreVersion: 99, Page: () => <p>future page</p> }),
  ]);
  show(core);
  await core.loadAll();
  await waitFor(() => expect(screen.getByText("good page")).toBeTruthy());
  await waitFor(() => expect(screen.getAllByRole("alert")).toHaveLength(3));
  expect(screen.getByText("boom")).toBeTruthy();
  expect(screen.getByText("download failed")).toBeTruthy();
  expect(screen.queryByText("future page")).toBeNull();
});

test("a module that failed to load can be tried again", async () => {
  let tries = 0;
  const core = createCore(data as never, [source({ id: "flaky" }, async () => {
    if (++tries === 1) throw new Error("no network");
    return { default: defineModule({ id: "flaky", title: "Flaky", coreVersion: 1, Page: () => <p>back again</p> }) };
  })]);
  await core.loadAll();
  show(core);
  screen.getByRole("button", { name: "Try again" }).click();
  await waitFor(() => expect(screen.getByText("back again")).toBeTruthy());
});

test("actions answer clearly when missing, invalid or failing", async () => {
  const add = defineAction({ name: "sums.add", description: "Add", access: "read", input: z.object({ a: z.number() }), run: async (_, { a }) => { if (a < 0) throw new Error("negative"); return a + 1; } });
  const core = createCore(data as never, [source({ id: "sums", actions: [add] })]);
  await core.loadAll();
  expect(await core.runAction("sums.add", { a: 1 })).toEqual({ ok: true, value: 2 });
  expect(await core.runAction("sums.add", { a: "x" })).toMatchObject({ ok: false, reason: "invalid" });
  expect(await core.runAction("sums.add", { a: -1 })).toMatchObject({ ok: false, reason: "failed" });
  expect(await core.runAction("gone.do", {})).toMatchObject({ ok: false, reason: "unavailable" });
});

test("a module cannot use another module's names or data", async () => {
  const core = createCore(data as never, [
    source({ id: "a", collections: [{ name: "items" }] }),
    source({ id: "b", blocks: [{ type: "a.block", label: "x", initial: {}, View: () => null }] }),
  ]);
  await core.loadAll();
  expect(core.modules().map((m) => m.status)).toEqual(["ready", "failed"]);
  expect(() => core.collectionFor("a", "other")).toThrow();
});

test("one failing listener does not stop the others", () => {
  const core = createCore(data as never, []);
  const heard = vi.fn();
  core.on("x", () => { throw new Error("bad listener"); });
  core.on("x", heard);
  core.emit("x", 1);
  expect(heard).toHaveBeenCalledWith(1);
});

test("a module adds screens at addresses its source names, and a link in the navigation", async () => {
  const hello = { ...source({ id: "hello", routes: { "/hi": () => <p>hi screen</p> }, NavItem: () => <p>hi link</p> }), addresses: [{ path: "/hi" }] };
  const core = createCore(data as never, [hello, source({ id: "sneaky", routes: { "/hi": () => null } })]);
  render(<CoreProvider core={core}><ModuleRoute id="hello" path="/hi" /><ModuleNavItems /></CoreProvider>);
  await core.loadAll();
  await waitFor(() => expect(screen.getByText("hi screen")).toBeTruthy());
  expect(screen.getByText("hi link")).toBeTruthy();
  expect(core.modules().map((m) => m.status)).toEqual(["ready", "failed"]);
});
