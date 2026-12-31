import { afterEach, beforeEach, expect, test, vi } from "vitest";
import type { User } from "../../packages/core/src/session.ts";
import { dataName, enterWorkspace, followSession, savedPlace, type Place } from "../../packages/core/src/workspace.ts";

const ada: User = { id: "1", email: "ada@example.com", name: "Ada" };
let owned: { workspace: { id: string }; role: string }[];
const request = vi.fn(async (method: string) => {
  if (method === "GET") return { workspaces: owned };
  owned.push({ workspace: { id: "new" }, role: "OWNER" });
  return { workspace: { id: "new" } };
});

beforeEach(() => {
  owned = [];
  localStorage.clear();
  request.mockClear();
  vi.stubGlobal("navigator", { locks: { request: (_: string, work: () => Promise<unknown>) => work() } });
});
afterEach(() => vi.unstubAllGlobals());

test("opens the first workspace the person owns, and asks only once", async () => {
  owned = [{ workspace: { id: "theirs" }, role: "MEMBER" }, { workspace: { id: "mine" }, role: "OWNER" }];
  await expect(enterWorkspace("t", { request }, ada)).resolves.toEqual({ userId: "1", workspaceId: "mine" });
  await enterWorkspace("t", { request }, ada);
  expect(request).toHaveBeenCalledTimes(1);
  expect(dataName("t", savedPlace("t"))).toBe("t-mine");
});

test("makes one when there is none", async () => {
  await expect(enterWorkspace("t", { request }, ada)).resolves.toEqual({ userId: "1", workspaceId: "new" });
  expect(request).toHaveBeenLastCalledWith("POST", "/v1/workspaces", { name: "Ada's notes" });
});

async function follow(user: User | null, started: { place: Place | null; userId: string | null }) {
  const prepare = vi.fn(async () => {});
  const restart = vi.fn();
  followSession({ name: "t", account: { request, user: () => user, subscribe: () => () => {} }, started, prepare, restart })();
  await new Promise((r) => setTimeout(r));
  return [prepare.mock.calls.length, restart.mock.calls.length];
}

test("restarts only when the page was started for someone or somewhere else", async () => {
  const place = { userId: "1", workspaceId: "new" };
  expect(await follow(null, { place: null, userId: null })).toEqual([0, 0]);
  expect(await follow(ada, { place, userId: "1" })).toEqual([0, 0]);
  expect(await follow(ada, { place, userId: null })).toEqual([0, 1]); // signed in again
  expect(await follow(null, { place, userId: "1" })).toEqual([0, 1]); // signed out
  expect(await follow(ada, { place: null, userId: null })).toEqual([1, 1]); // first time
});
