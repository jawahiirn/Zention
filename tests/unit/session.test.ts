import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { createSession, Unreachable, type Session } from "../../packages/core/src/session.ts";

const ada = { id: "1", email: "ada@example.com", name: "Ada" };
const refused = (status: number, code: string) => Response.json({ error: { code, message: code } }, { status });
const done = () => new Response(null, { status: 204 });

/** A small stand-in for the API. `expired` is what the access cookie would be. */
let api: { expired: boolean; signedIn: boolean; down: boolean };
let calls: string[];
let open: Session[];
const account = () => { const a = createSession({ name: "t", apiUrl: "/api" }); open.push(a); return a; };

beforeEach(() => {
  api = { expired: false, signedIn: true, down: false };
  calls = [];
  open = [];
  localStorage.clear();
  let last: Promise<unknown> = Promise.resolve(); // jsdom has no locks
  vi.stubGlobal("navigator", { locks: { request: (_: string, work: () => Promise<unknown>) => { const next = last.then(work); last = next.catch(() => {}); return next; } } });
  vi.stubGlobal("fetch", vi.fn(async (url: string, init: RequestInit) => {
    calls.push(`${init.method} ${url}`);
    if (api.down) throw new TypeError("no network");
    if (url === "/api/v1/auth/google") { api.signedIn = true; api.expired = false; return Response.json({ user: ada }); }
    if (url === "/api/v1/auth/sign-out") { api.signedIn = false; return done(); }
    if (!api.signedIn) return refused(401, "signed_out");
    if (url === "/api/v1/auth/refresh") { api.expired = false; return done(); }
    return api.expired ? refused(401, "token_expired") : Response.json({ sessions: [] });
  }));
});
afterEach(() => { open.forEach((a) => a.close()); vi.unstubAllGlobals(); });

test("signing in is remembered on the device, signing out is too", async () => {
  const a = account();
  expect(a.user()).toBeNull();
  await a.signIn("google-token");
  expect(account().user()).toEqual(ada);
  await a.signOut();
  expect([a.user(), account().user()]).toEqual([null, null]);
});

test("an expired token is renewed once and the request repeated", async () => {
  api.expired = true;
  await expect(account().devices()).resolves.toEqual([]);
  expect(calls).toEqual(["GET /api/v1/me/sessions", "POST /api/v1/auth/refresh", "GET /api/v1/me/sessions"]);
});

test("many requests in two tabs renew only once", async () => {
  api.expired = true;
  const [one, two] = [account(), account()];
  await Promise.all([one.devices(), one.devices(), two.devices(), two.devices()]);
  expect(calls.filter((c) => c.endsWith("/refresh"))).toHaveLength(1);
});

test("a session ended elsewhere signs this device out", async () => {
  const a = account();
  await a.signIn("google-token");
  api.signedIn = false;
  await expect(a.devices()).rejects.toMatchObject({ code: "signed_out" });
  expect(a.user()).toBeNull();
});

test("no answer, or a broken server, never signs anyone out", async () => {
  const a = account();
  await a.signIn("google-token");
  api.down = true;
  await expect(a.devices()).rejects.toBeInstanceOf(Unreachable);
  await expect(a.signOut()).rejects.toBeInstanceOf(Unreachable);
  for (const answer of [new Response("", { status: 502 }), new Response("<html>")]) {
    vi.mocked(fetch).mockResolvedValueOnce(answer);
    await expect(a.devices()).rejects.toBeInstanceOf(Unreachable);
  }
  expect(a.user()).toEqual(ada);
});

test("signing in or out in another tab counts here too", async () => {
  const a = account();
  const heard = vi.fn();
  a.subscribe(heard);
  localStorage.setItem("t:user", JSON.stringify(ada));
  window.dispatchEvent(new StorageEvent("storage", { key: "t:user" }));
  expect(a.user()).toEqual(ada);
  localStorage.clear();
  window.dispatchEvent(new StorageEvent("storage", { key: null }));
  expect(a.user()).toBeNull();
  expect(heard).toHaveBeenCalledTimes(2);
});
