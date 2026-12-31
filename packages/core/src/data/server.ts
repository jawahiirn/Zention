import { offsetFrom, Refused, Unreachable } from "../session.ts";

/** The server the notes sync with, or `null` to keep them on this device. */
export type Server = {
  /** A request to the sync endpoints. Throws `Unreachable` or `Refused`. */
  request: (method: string, path: string, body?: unknown) => Promise<unknown>;
  /** Where page text is synced, and in which workspace. */
  textUrl: string;
  workspaceId: string;
  /** What opens the live connection, where cookies do not travel. */
  ticket: () => Promise<string>;
  /** The server's time minus ours, from its last answer. `null` before the first one. */
  clockOffset: () => number | null;
};

/** A server without sign-in: the stand-in of development and tests. It has one workspace. */
export function openServer(url: string): Server {
  let offset: number | null = null;
  return {
  textUrl: url.replace(/^http/, "ws"),
  workspaceId: "dev",
  ticket: async () => "dev",
  clockOffset: () => offset,
  async request(method, path, body) {
    const res = await fetch(`${url}/v1/workspaces/dev${path}`, {
      method,
      headers: { "content-type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
    }).catch((cause: unknown) => { throw new Unreachable("The server could not be reached.", { cause }); });
    offset = offsetFrom(res) ?? offset;
    if (res.status >= 500) throw new Unreachable(`The server answered ${res.status}.`);
    if (!res.ok) throw new Refused("unknown", `The server answered ${res.status}.`);
    return res.json();
  },
  };
}

/** A workspace of the signed-in person. `request` is the account's, which signs and renews. */
export function signedServer(account: Pick<Server, "request" | "clockOffset">, workspaceId: string, textUrl: string): Server {
  // One ticket opens every document until it ends, after 5 minutes.
  let ticket: Promise<string> | null = null;
  let ends = 0;
  return {
    textUrl,
    workspaceId,
    clockOffset: account.clockOffset,
    request: (method, path, body) => account.request(method, `/v1/workspaces/${workspaceId}${path}`, body),
    ticket() {
      if (ticket && Date.now() < ends) return ticket;
      // By our own clock, with a minute to spare.
      ends = Date.now() + 4 * 60_000;
      ticket = account.request("POST", "/v1/auth/socket-ticket").then((answer) => (answer as { ticket: string }).ticket);
      ticket.catch(() => { ticket = null; });
      return ticket;
    },
  };
}
