import { createCollection, type Collection, type NonSingleResult, type SyncConfig } from "@tanstack/db";
import { Refused, Unreachable } from "../account.ts";
import { makeCopy } from "./copy.ts";
import { createDocs } from "./docs.ts";
import { openLocalDb } from "./local-db.ts";
import { applyOp, applyRow, createClock, type Fields, type Op, type Row } from "./merge.ts";
import type { Server } from "./server.ts";

export type CollectionDef = { name: string };
/** `deviceOnly`: there is no server to sync with, so nothing leaves the device. */
export type SyncStatus = { deviceOnly: boolean; online: boolean; waiting: number; error: string | null };
export type Rows = Collection<Row, string> & NonSingleResult;

export type DataStore = {
  rows: Rows;
  /** Shows the change at once. Resolves when it is saved on this device, online or not. */
  write: (id: string, fields: Fields) => Promise<void>;
};
export type Data = Awaited<ReturnType<typeof openData>>;

/** What the server has for one collection after our cursor. */
type Changes = { rows: Row[]; next: string; more: boolean };

type Entry = DataStore & { name: string; show: (changes: ((get: (id: string) => Row | undefined) => Row)[]) => void };

/** Without a `server` nothing is contacted. Changes stay queued, ready for when there is one. */
export async function openData(opts: { name: string; server: Server | null }) {
  const { server } = opts;
  const local = await openLocalDb(opts.name);
  const stamp = createClock(crypto.randomUUID().slice(0, 8));
  const channel = new BroadcastChannel(`${opts.name}:sync`);
  const stop = new AbortController();
  const entries = new Map<string, Entry>();

  let status: SyncStatus = { deviceOnly: server === null, online: false, waiting: 0, error: null };
  const listeners = new Set<() => void>();
  const setStatus = (next: Partial<SyncStatus>) => {
    const merged = { ...status, ...next };
    if (merged.online === status.online && merged.waiting === status.waiting && merged.error === status.error) return;
    status = merged;
    listeners.forEach((l) => l());
  };
  const share = (next: Partial<SyncStatus>) => { setStatus(next); channel.postMessage({ status: next }); };

  const docs = createDocs({ dbName: opts.name, wsUrl: server?.textUrl ?? null, local, onDirty: () => poke() });

  function collection({ name }: CollectionDef): DataStore {
    const existing = entries.get(name);
    if (existing) return existing;

    let sync!: Parameters<SyncConfig<Row, string>["sync"]>[0];
    const rows = createCollection<Row, string>({
      id: name,
      getKey: (row) => row.id,
      startSync: true,
      gcTime: 0,
      sync: { rowUpdateMode: "full", sync: (params) => { sync = params; } },
    }) as unknown as Rows;

    // Merging is safe in any order, so it does not matter which arrives first:
    // the saved rows, an edit made here, one from another tab, or one from the server.
    const latest = new Map<string, Row>();
    const show: Entry["show"] = (changes) => {
      const changed = new Set<string>();
      const isNew = new Set<string>();
      for (const change of changes) {
        const next = change((id) => latest.get(id));
        if (latest.get(next.id) === next) continue;
        if (!latest.has(next.id)) isNew.add(next.id);
        latest.set(next.id, next);
        changed.add(next.id);
      }
      if (!changed.size) return;
      sync.begin();
      for (const id of changed) sync.write({ type: isNew.has(id) ? "insert" : "update", value: latest.get(id)! });
      sync.commit();
    };

    const entry: Entry = {
      name, rows, show,
      write: async (id, fields) => {
        const op: Op = { opId: crypto.randomUUID(), collection: name, key: id, fields, at: stamp() };
        show([(get) => applyOp(get(id), op)]);
        await local.saveOp(op);
        channel.postMessage({ op });
        poke();
      },
    };
    entries.set(name, entry);
    local.rows(name).then(
      (saved) => { show(saved.map((row) => (get) => applyRow(get(row.id), row))); sync.markReady(); poke(); },
      (e) => sync.fail(e),
    );
    return entry;
  }

  // --- sync: exactly one tab talks to the server at a time ---

  let isSyncTab = false;
  let running = false;
  let again = false;

  function poke() {
    if (isSyncTab) void run();
    else channel.postMessage({ poke: true });
  }

  async function run() {
    if (running) { again = true; return; }
    running = true;
    try {
      do { again = false; await push(); await pull(); await docs.flush(); } while (again && !stop.signal.aborted);
      share({ online: true, error: null, waiting: await waiting() });
    } catch (e) {
      if (stop.signal.aborted) return;
      const offline = e instanceof Unreachable;
      if (!offline) console.error("Sync failed", e);
      const error = e instanceof Refused && e.code === "signed_out" ? "Sign in again to sync." : String(e);
      share({ online: !offline, error: offline ? null : error, waiting: await waiting() });
    } finally { running = false; }
  }

  const waiting = async () => (await local.ops()).length + (await local.dirtyDocs()).length;

  async function push() {
    for (;;) {
      const batch = (await local.ops()).slice(0, 200);
      if (!batch.length) return;
      await server!.request("POST", "/sync/push", { ops: batch.map(([, op]) => op) });
      await local.removeOps(batch.map(([key]) => key));
    }
  }

  /** One request covers every collection. It asks again while one of them has more. */
  async function pull() {
    for (let more = entries.size > 0; more; ) {
      const names = [...entries.keys()];
      const cursors = Object.fromEntries(await Promise.all(names.map(async (name) => [name, await local.cursor(name)] as const)));
      const { collections } = (await server!.request("POST", "/sync/pull", { cursors })) as { collections: Record<string, Changes> };
      more = false;
      for (const [name, { rows, next, more: rest }] of Object.entries(collections)) {
        more ||= rest;
        if (next === cursors[name]) continue;
        await local.saveRows(name, rows, next);
        receive(name, rows);
        channel.postMessage({ collection: name, rows });
      }
    }
  }

  const receive = (name: string, rows: Row[]) => entries.get(name)?.show(rows.map((row) => (get) => applyRow(get(row.id), row)));

  channel.onmessage = ({ data }) => {
    if (data.poke && isSyncTab) void run();
    if (data.status) setStatus(data.status);
    if (data.rows) receive(data.collection, data.rows);
    if (data.op) entries.get(data.op.collection)?.show([(get) => applyOp(get(data.op.key), data.op)]);
  };
  const onWake = () => poke();
  window.addEventListener("online", onWake);
  document.addEventListener("visibilitychange", onWake);
  const timer = setInterval(() => { if (isSyncTab) void run(); }, 3000);

  if (server) void navigator.locks.request(`${opts.name}:sync`, { signal: stop.signal }, async () => {
    isSyncTab = true;
    void run();
    await new Promise((r) => stop.signal.addEventListener("abort", r, { once: true }));
  }).catch(() => undefined);

  return {
    collection,
    openDoc: docs.open,
    makeCopy: () => makeCopy(opts.name, local),
    status: () => status,
    onStatus: (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; },
    close: () => {
      stop.abort(); clearInterval(timer);
      window.removeEventListener("online", onWake);
      document.removeEventListener("visibilitychange", onWake);
      channel.close(); docs.close(); local.close();
    },
  };
}
