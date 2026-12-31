import { HocuspocusProvider, HocuspocusProviderWebsocket } from "@hocuspocus/provider";
import { IndexeddbPersistence } from "y-indexeddb";
import * as Y from "yjs";
import type { LocalDb } from "./local-db.ts";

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
export function createDocs(opts: { dbName: string; wsUrl: string | null; local: LocalDb; onDirty: () => void }) {
  const socket = opts.wsUrl === null ? null : new HocuspocusProviderWebsocket({ url: opts.wsUrl, delay: 500, minDelay: 500, maxDelay: 3000 });
  socket?.on("maxAttemptsFailed", ({ error }: { error: unknown }) => console.error("Live connection gave up", error));
  type Entry = OpenDoc & { users: number; provider: HocuspocusProvider | null; close: () => void };
  const open = new Map<string, Entry>();

  function acquire(id: string): Entry {
    const existing = open.get(id);
    if (existing) { existing.users += 1; return existing; }

    const ydoc = new Y.Doc();
    const disk = new IndexeddbPersistence(docPrefix(opts.dbName) + id, ydoc);
    const provider = socket && new HocuspocusProvider({ name: id, document: ydoc, websocketProvider: socket, awareness: null });
    provider?.attach();
    const tabs = new BroadcastChannel(`${opts.dbName}:doc:${id}`);
    tabs.onmessage = (e) => Y.applyUpdate(ydoc, e.data as Uint8Array, FROM_TAB);
    ydoc.on("update", (update: Uint8Array, origin: unknown) => {
      if (origin === disk || (provider && origin === provider) || origin === FROM_TAB) return;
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
      id, ydoc, provider, users: 1,
      ready: disk.whenSynced.then(() => undefined),
      release: () => {
        entry.users -= 1;
        // Wait a little so React remounts and quick navigation reuse the open document.
        setTimeout(() => { if (entry.users === 0 && open.get(id) === entry) { open.delete(id); entry.close(); } }, 1000);
      },
      close: () => { tabs.close(); provider?.destroy(); void disk.destroy(); ydoc.destroy(); },
    };
    open.set(id, entry);
    return entry;
  }

  /** Sends text written offline, including for pages that are no longer open. */
  async function flush() {
    for (const [key, { token, at }] of await opts.local.dirtyDocs()) {
      if (Date.now() - at < 500) { setTimeout(opts.onDirty, 600); continue; } // let the disk write finish
      const id = String(key);
      const doc = acquire(id);
      try {
        await doc.ready;
        const done = await until(() => !!doc.provider?.isSynced && !doc.provider.hasUnsyncedChanges, 5000);
        if (done) await opts.local.clearDocDirty(id, token);
      } finally { doc.release(); }
    }
  }

  return {
    open: (id: string): OpenDoc => acquire(id),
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
