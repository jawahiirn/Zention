import { HocuspocusProvider, HocuspocusProviderWebsocket } from "@hocuspocus/provider";
import { IndexeddbPersistence } from "y-indexeddb";
import * as Y from "yjs";
import type { LocalDb } from "./local-db.ts";
import type { Server } from "./server.ts";

export type OpenDoc = { id: string; ydoc: Y.Doc; ready: Promise<void>; release: () => void };

const FROM_TAB = Symbol("other-tab");
const docPrefix = (dbName: string) => `${dbName}:doc:`;

/** The text of every page saved on this device, open or not. Nothing is sent anywhere. */
export async function savedDocs(dbName: string) {
  const prefix = docPrefix(dbName);
  const found: [id: string, update: Uint8Array][] = [];
  for (const { name } of await indexedDB.databases()) {
    if (!name?.startsWith(prefix)) continue;
    const ydoc = new Y.Doc();
    const disk = new IndexeddbPersistence(name, ydoc);
    await disk.whenSynced;
    found.push([name.slice(prefix.length), Y.encodeStateAsUpdate(ydoc)]);
    await disk.destroy();
    ydoc.destroy();
  }
  return found;
}

/** Adds to a page's saved text, without opening it in the app. */
export async function saveDoc(dbName: string, id: string, update: Uint8Array) {
  const ydoc = new Y.Doc();
  const disk = new IndexeddbPersistence(docPrefix(dbName) + id, ydoc);
  await disk.whenSynced;
  Y.applyUpdate(ydoc, update);
  await disk.destroy();
  ydoc.destroy();
}

/** Page text. Saved on the device first, merged with the server and other tabs whenever possible. */
export function createDocs(opts: { dbName: string; server: Server | null; local: LocalDb; onDirty: () => void }) {
  const { server } = opts;
  const socket = server && new HocuspocusProviderWebsocket({ url: server.textUrl, delay: 500, minDelay: 500, maxDelay: 3000 });
  socket?.on("maxAttemptsFailed", ({ error }: { error: unknown }) => console.error("Live connection gave up", error));
  type Entry = OpenDoc & { users: number; link: ReturnType<typeof connect> | null; close: () => void };
  const open = new Map<string, Entry>();

  function acquire(id: string): Entry {
    const existing = open.get(id);
    if (existing) { existing.users += 1; return existing; }

    const ydoc = new Y.Doc();
    const disk = new IndexeddbPersistence(docPrefix(opts.dbName) + id, ydoc);
    const link = socket && connect(id, ydoc);
    const tabs = new BroadcastChannel(`${opts.dbName}:doc:${id}`);
    tabs.onmessage = (e) => Y.applyUpdate(ydoc, e.data as Uint8Array, FROM_TAB);
    ydoc.on("update", (update: Uint8Array, origin: unknown) => {
      if (origin === disk || origin instanceof HocuspocusProvider || origin === FROM_TAB) return;
      tabs.postMessage(update);
      markDirty();
    });
    // The first change is recorded at once; the rest of a burst of typing shares one more record.
    let resting = false, missed = false;
    const markDirty = () => {
      if (resting) { missed = true; return; }
      resting = true;
      setTimeout(() => { resting = false; if (missed) { missed = false; markDirty(); } }, 300);
      void opts.local.markDocDirty(id).then(opts.onDirty, (e) => console.error("Could not record unsent text", e));
    };

    const entry: Entry = {
      id, ydoc, link, users: 1,
      ready: disk.whenSynced.then(() => undefined),
      release: () => {
        entry.users -= 1;
        // Wait a little so React remounts and quick navigation reuse the open document.
        setTimeout(() => { if (entry.users === 0 && open.get(id) === entry) { open.delete(id); entry.close(); } }, 1000);
      },
      close: () => { tabs.close(); link?.close(); void disk.destroy(); ydoc.destroy(); },
    };
    open.set(id, entry);
    return entry;
  }

  /**
   * Keeps one document connected to the server. A refusal is tried again, ever more slowly: the row
   * may not have been sent yet, or the ticket may have ended. `name` is `null` until it is known.
   */
  function join(name: () => Promise<string | null>, ydoc: Y.Doc, on: { synced?: () => void; message?: (payload: string) => void } = {}) {
    let provider: HocuspocusProvider | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let wait = 1000;
    let closed = false;
    let next: (() => void) | null = null; // what to do when the wait is over
    const later = (work: () => void) => {
      clearTimeout(timer);
      if (closed) return;
      next = work;
      timer = setTimeout(hurry, wait);
      wait = Math.min(wait * 2, 60_000);
    };
    /** Tries at once, when there is reason to think the trouble is over. */
    const hurry = () => {
      clearTimeout(timer);
      const work = next;
      next = null;
      work?.();
    };
    const start = async () => {
      const full = await name();
      if (closed) return;
      if (!full) return later(() => void start());
      provider = new HocuspocusProvider({
        name: `${server!.workspaceId}/${full}`,
        document: ydoc,
        websocketProvider: socket!,
        awareness: null,
        token: () => server!.ticket(),
        onSynced: () => { wait = 1000; on.synced?.(); },
        onAuthenticationFailed: () => later(() => void provider?.authenticate()),
        onStateless: ({ payload }) => on.message?.(payload),
      });
      provider.attach();
    };
    void start().catch((e) => console.error("Could not connect to the server", e));
    return { provider: () => provider, hurry, close: () => { closed = true; clearTimeout(timer); provider?.destroy(); } };
  }

  /** One page's text, which is named by its row's collection and id. */
  function connect(id: string, ydoc: Y.Doc) {
    const answers = new Map<string, () => void>();
    const link = join(async () => {
      const collection = await opts.local.collectionOf(id);
      return collection && `${collection}/${id}`;
    }, ydoc, {
      message: (payload) => {
        const { type, id: asked } = JSON.parse(payload);
        if (type === "stored") answers.get(asked)?.();
      },
    });
    return {
      close: link.close,
      /** Sends what is new, and says whether the server has stored it, which is more than received it. */
      async store() {
        // The row has been sent by now, if the page was refused for the lack of it.
        link.hurry();
        const synced = () => !!link.provider()?.isSynced && !link.provider()!.hasUnsyncedChanges;
        if (!(await until(synced, 5000))) return false;
        const asked = crypto.randomUUID();
        let stored = false;
        answers.set(asked, () => { stored = true; });
        link.provider()!.sendStateless(JSON.stringify({ type: "store", id: asked }));
        await until(() => stored, 5000);
        answers.delete(asked);
        return stored;
      },
    };
  }

  /**
   * Calls `onChange` when the server says rows have changed, and each time the connection is made,
   * since something may have changed while it was not.
   */
  function listen(onChange: () => void) {
    if (!socket) return () => {};
    const ydoc = new Y.Doc();
    const link = join(async () => "_changes", ydoc, { synced: onChange, message: (payload) => { if (payload === "changed") onChange(); } });
    return () => { link.close(); ydoc.destroy(); };
  }

  /** Sends text written offline, including for pages that are no longer open. */
  async function flush() {
    for (const [key, { token, at }] of await opts.local.dirtyDocs()) {
      if (Date.now() - at < 500) { setTimeout(opts.onDirty, 600); continue; } // let the disk write finish
      const id = String(key);
      const doc = acquire(id);
      try {
        await doc.ready;
        if (await doc.link?.store()) await opts.local.clearDocDirty(id, token);
      } finally { doc.release(); }
    }
  }

  /** A copy of the page's text as saved on this device, without connecting it to anything. */
  async function read(id: string) {
    const name = docPrefix(opts.dbName) + id;
    const ydoc = new Y.Doc();
    const live = open.get(id);
    if (live) {
      await live.ready;
      Y.applyUpdate(ydoc, Y.encodeStateAsUpdate(live.ydoc));
    } else if ((await indexedDB.databases()).some((db) => db.name === name)) {
      const disk = new IndexeddbPersistence(name, ydoc);
      await disk.whenSynced;
      await disk.destroy();
    }
    return ydoc;
  }

  return {
    read,
    open: (id: string): OpenDoc => acquire(id),
    listen,
    flush,
    close: () => { for (const e of open.values()) e.close(); open.clear(); socket?.destroy(); },
  };
}

async function until(test: () => boolean, ms: number) {
  const end = Date.now() + ms;
  while (!test()) {
    if (Date.now() > end) return false;
    await new Promise((r) => setTimeout(r, 50));
  }
  return true;
}
