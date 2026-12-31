export type User = { id: string; email: string; name: string };
/** One signed-in device. `lastUsedAt` can be about 10 minutes behind. */
export type Device = { id: string; device: string; createdAt: string; lastUsedAt: string; current: boolean };
export type Session = ReturnType<typeof createSession>;

/** The server did not answer. That counts as offline, never as signed out. */
export class Unreachable extends Error {}

/** The server refused. Act on `code`; the message is for people. */
export class Refused extends Error {
  readonly code: string;
  constructor(code: string, message: string) { super(message); this.code = code; }
}

/** How far the server's clock is from ours, going by the `X-Server-Time` of one of its answers. */
export function offsetFrom(res: Response): number | null {
  const time = Number(res.headers.get("x-server-time") ?? Number.NaN);
  return Number.isFinite(time) ? time - Date.now() : null;
}

/**
 * Who is signed in on this device, and requests in their name (section 2 of docs/api/contract.md).
 *
 * The tokens are in cookies that no script can read, so this never sees them. It remembers only the
 * person, which keeps the app usable offline. Signing out never touches what is written on the device.
 */
export function createSession({ name, apiUrl }: { name: string; apiUrl: string }) {
  const userKey = `${name}:user`;
  const renewedKey = `${name}:renewed`;
  const listeners = new Set<() => void>();
  const read = (): User | null => {
    try { return JSON.parse(localStorage.getItem(userKey) ?? "null"); } catch { return null; }
  };
  let user = read();
  let offset: number | null = null;

  function setUser(next: User | null) {
    if (next) localStorage.setItem(userKey, JSON.stringify(next));
    else localStorage.removeItem(userKey);
    show(next);
  }
  function show(next: User | null) {
    if (JSON.stringify(next) === JSON.stringify(user)) return;
    user = next;
    listeners.forEach((l) => l());
  }
  // Another tab signed in or out. All tabs share the cookies, so it holds here too.
  const onStorage = (e: StorageEvent) => { if (e.key === userKey || e.key === null) show(read()); };
  window.addEventListener("storage", onStorage);

  /** Whatever changes the cookies happens one at a time, in all tabs together. */
  const alone = <T,>(work: () => Promise<T>): Promise<T> => navigator.locks.request(`${name}:tokens`, work) as Promise<T>;

  async function send(method: string, path: string, body?: unknown): Promise<unknown> {
    const res = await fetch(apiUrl + path, {
      method,
      headers: { "content-type": "application/json", "x-zention-contract": "1" },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(15_000),
    }).catch((cause: unknown) => { throw new Unreachable("The server could not be reached.", { cause }); });
    offset = offsetFrom(res) ?? offset;
    if (res.status >= 500) throw new Unreachable(`The server answered ${res.status}.`);
    if (res.status === 204) return undefined;
    // An answer that is not JSON came from something in between, not from the API.
    const answer = await res.json().catch((cause: unknown) => { throw new Unreachable("The server's answer could not be read.", { cause }); });
    if (!res.ok) throw new Refused(answer?.error?.code ?? "unknown", answer?.error?.message ?? `The server answered ${res.status}.`);
    return answer;
  }

  /** Does nothing if another tab renewed after `before` was read. */
  const renew = (before: string | null) => alone(async () => {
    if (localStorage.getItem(renewedKey) !== before) return;
    await send("POST", "/v1/auth/refresh");
    localStorage.setItem(renewedKey, crypto.randomUUID());
  });

  /** A request in the person's name. Renews the access token when needed, without them noticing. */
  async function request(method: string, path: string, body?: unknown): Promise<unknown> {
    const before = localStorage.getItem(renewedKey);
    try {
      return await send(method, path, body).catch(async (e: unknown) => {
        if (!(e instanceof Refused) || e.code !== "token_expired") throw e;
        await renew(before);
        return send(method, path, body);
      });
    } catch (e) {
      if (e instanceof Refused && e.code === "signed_out") setUser(null);
      throw e;
    }
  }

  return {
    user: () => user,
    subscribe: (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; },
    request,
    clockOffset: () => offset,

    /** `idToken` comes from Google's sign-in button. */
    signIn: (idToken: string) => alone(async () => {
      const answer = (await send("POST", "/v1/auth/google", { idToken })) as { user: User };
      localStorage.setItem(renewedKey, crypto.randomUUID());
      setUser(answer.user);
    }),
    /** Ends this device's session only. Needs the server, since only it can remove the cookies. */
    signOut: () => alone(async () => { await send("POST", "/v1/auth/sign-out"); setUser(null); }),

    devices: async () => ((await request("GET", "/v1/me/sessions")) as { sessions: Device[] }).sessions,
    signOutDevice: async (id: string) => { await request("DELETE", `/v1/me/sessions/${encodeURIComponent(id)}`); },
    signOutOthers: async () => { await request("DELETE", "/v1/me/sessions"); },

    close: () => window.removeEventListener("storage", onStorage),
  };
}
