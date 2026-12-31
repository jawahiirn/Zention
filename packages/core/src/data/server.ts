import { Refused, Unreachable } from "../account.ts";

/** The server the notes sync with, or `null` to keep them on this device. */
export type Server = {
  /** A request to the sync endpoints. Throws `Unreachable` or `Refused`. */
  request: (method: string, path: string, body?: unknown) => Promise<unknown>;
  /** Where page text is synced. */
  textUrl: string;
};

/** A server without sign-in: the stand-in of development and tests. */
export const openServer = (url: string): Server => ({
  textUrl: url.replace(/^http/, "ws"),
  async request(method, path, body) {
    const res = await fetch(url + path, {
      method,
      headers: { "content-type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
    }).catch((cause: unknown) => { throw new Unreachable("The server could not be reached.", { cause }); });
    if (res.status >= 500) throw new Unreachable(`The server answered ${res.status}.`);
    if (!res.ok) throw new Refused("unknown", `The server answered ${res.status}.`);
    return res.json();
  },
});

/** The signed-in person's server: `request` is the account's, which signs and renews. */
export const signedServer = (account: { request: Server["request"] }, textUrl: string): Server => ({ request: account.request, textUrl });
