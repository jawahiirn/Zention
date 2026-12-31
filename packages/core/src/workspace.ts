import type { Account, User } from "./account.ts";

/** The workspace whose data this device shows, and whose it is. */
export type Place = { userId: string; workspaceId: string };

type Membership = { workspace: { id: string }; role: string };

/**
 * Remembered after signing out too, so what was written stays on the screen. It is synced only
 * while that same person is signed in.
 */
export function savedPlace(name: string): Place | null {
  try { return JSON.parse(localStorage.getItem(`${name}:workspace`) ?? "null"); } catch { return null; }
}

/** Where the device keeps a workspace's data. Without one, under the app's own name. */
export const dataName = (name: string, place: Place | null) => (place ? `${name}-${place.workspaceId}` : name);

/** The person's own workspace: the first they own, made if there is none. Needs the server. */
export function enterWorkspace(name: string, account: Pick<Account, "request">, user: User): Promise<Place> {
  // One tab at a time, so that two tabs do not make two workspaces.
  return navigator.locks.request(`${name}:workspace`, async () => {
    const saved = savedPlace(name);
    if (saved?.userId === user.id) return saved;
    const { workspaces } = (await account.request("GET", "/v1/me")) as { workspaces: Membership[] };
    const id = workspaces.find((w) => w.role === "OWNER")?.workspace.id
      ?? ((await account.request("POST", "/v1/workspaces", { name: `${user.name}'s notes`.slice(0, 80) })) as Membership).workspace.id;
    const place = { userId: user.id, workspaceId: id };
    localStorage.setItem(`${name}:workspace`, JSON.stringify(place));
    return place;
  }) as Promise<Place>;
}

const RETRY_MS = 10_000;

/**
 * Keeps the page on the signed-in person's workspace: when that is not what it was started with,
 * finds it, lets `prepare` move things over, and asks for a restart.
 */
export function followAccount(opts: {
  name: string;
  account: Pick<Account, "request" | "user" | "subscribe">;
  /** What the page was started with: the place, and who was signed in. */
  started: { place: Place | null; userId: string | null };
  prepare: (place: Place) => Promise<void>;
  restart: () => void;
}) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let restarting = false;
  const check = async () => {
    clearTimeout(timer);
    const user = opts.account.user();
    const { place, userId } = opts.started;
    const rightPlace = !!user && place?.userId === user.id;
    // Signing in or out on the same workspace only starts or stops syncing.
    const restartNow = user ? rightPlace && userId !== user.id : userId !== null;
    if (restarting) return;
    if (restartNow) { restarting = true; return opts.restart(); }
    if (!user || rightPlace) return;
    try {
      await opts.prepare(await enterWorkspace(opts.name, opts.account, user));
      restarting = true;
      opts.restart();
    } catch (e) {
      console.error("Could not open the workspace, will try again", e);
      timer = setTimeout(() => void check(), RETRY_MS);
    }
  };
  const stop = opts.account.subscribe(() => void check());
  void check();
  return () => { clearTimeout(timer); stop(); };
}
