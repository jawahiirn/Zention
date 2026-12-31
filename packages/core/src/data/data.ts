import * as Y from "yjs";
import { createCollection, type Collection, type NonSingleResult, type SyncConfig } from "@tanstack/db";
import { Refused, Unreachable } from "../session.ts";
import { makeCopy, type NotesCopy } from "./copy.ts";
import { changesFor, missingFrom, readCopy } from "./read-copy.ts";
import { createDocs } from "./docs.ts";
import { openLocalDb } from "./local-db.ts";
import { applyOp, applyRow, createClock, type Fields, type Op, type Row } from "./merge.ts";
import type { Server } from "./server.ts";

export type CollectionDef = { name: string };
/** `deviceOnly`: there is no server to sync with, so nothing leaves the device. */
/** `refused` counts the changes the server would not take, since the app was opened. */
export type SyncStatus = { deviceOnly: boolean; online: boolean; waiting: number; refused: number; error: string | null };
export type Rows = Collection<Row, string> & NonSingleResult;

export type DataStore = {
  rows: Rows;
  /** Shows the change at once. Resolves when it is saved on this device, online or not. */
  write: (id: string, fields: Fields) => Promise<void>;
};
export type Data = Awaited<ReturnType<typeof openData>>;

/** What the server has for one collection after our cursor. */
type Changes = { rows: Row[]; next: string; more: boolean };

type Entry = DataStore & {
  name: string;
  show: (changes: ((get: (id: string) => Row | undefined) => Row)[]) => void;
  /** Puts `row` in place of ours, without merging. Without a row, ours goes. */
  replace: (id: string, row: Row | undefined) => void;
};

const FIRST_PAUSE_MS = 2_000;
/** How often to ask when all is well, so that a free server can still go to sleep in between. */
const QUIET_MS = 60_000;

/** Without a `server` nothing is contacted. Changes stay queued, ready for when there is one. */
export async function openData(opts: { name: string; server: Server | null }) {
  const { server } = opts;
  const local = await openLocalDb(opts.name);
  // This device's clock, corrected by how far the server's was from it when last heard.
  const offsetKey = `${opts.name}:clock`;
  const stamp = createClock(crypto.randomUUID().slice(0, 8), () => Date.now() + Number(localStorage.getItem(offsetKey) ?? 0));
  const see = (row: Row) => Object.values(row._at).forEach(stamp.see);
  const channel = new BroadcastChannel(`${opts.name}:sync`);
  const stop = new AbortController();
  const entries = new Map<string, Entry>();

  let status: SyncStatus = { deviceOnly: server === null, online: false, waiting: 0, refused: 0, error: null };
  const listeners = new Set<() => void>();
  const setStatus = (next: Partial<SyncStatus>) => {
    const merged = { ...status, ...next };
    if (merged.online === status.online && merged.waiting === status.waiting && merged.refused === status.refused && merged.error === status.error) return;
    status = merged;
    listeners.forEach((l) => l());
  };
  const share = (next: Partial<SyncStatus>) => { setStatus(next); channel.postMessage({ status: next }); };

  const docs = createDocs({ dbName: opts.name, server, local, onDirty: () => poke() });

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
        see(next);
        changed.add(next.id);
      }
      if (!changed.size) return;
      sync.begin();
      for (const id of changed) sync.write({ type: isNew.has(id) ? "insert" : "update", value: latest.get(id)! });
      sync.commit();
    };

    const replace: Entry["replace"] = (id, row) => {
      if (!row && !latest.has(id)) return;
      sync.begin();
      if (row) sync.write({ type: latest.has(id) ? "update" : "insert", value: row });
      else sync.write({ type: "delete", value: latest.get(id)! });
      sync.commit();
      if (row) latest.set(id, row); else latest.delete(id);
    };

    const entry: Entry = {
      name, rows, show, replace,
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

  /**
   * Brings back what a copy has and this device does not. It joins with what is here, newest change
   * first, and is queued like any other change, so it is sent too. Safe to do twice.
   */
  async function restoreCopy(copy: NotesCopy) {
    const here = new Map((await local.allRows()).map(([collection, row]) => [`${collection}/${row.id}`, row]));
    // Rows before text: the server takes the text of a page only when it knows the page.
    for (const [collection, rows] of Object.entries(copy.rows)) {
      for (const row of rows) {
        for (const { at, fields } of changesFor(here.get(`${collection}/${row.id}`), row)) {
          const op: Op = { opId: crypto.randomUUID(), collection, key: row.id, fields, at };
          await local.saveOp(op);
          entries.get(collection)?.show([(get) => applyOp(get(row.id), op)]);
          channel.postMessage({ op });
        }
      }
    }
    for (const [id, update] of Object.entries(copy.docs)) {
      const doc = docs.open(id);
      try {
        await doc.ready;
        // Text already here changes nothing. New text is saved, shown and queued like typing.
        Y.applyUpdate(doc.ydoc, Uint8Array.from(atob(update), (c) => c.charCodeAt(0)));
      } finally { doc.release(); }
    }
    poke();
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
      const left = await waiting();
      share({ online: true, error: null, waiting: left });
      if (left) retry(); else { pause = FIRST_PAUSE_MS; later(QUIET_MS); }
    } catch (e) {
      if (stop.signal.aborted) return;
      const offline = e instanceof Unreachable;
      if (!offline) console.error("Sync failed", e);
      const error = e instanceof Refused && e.code === "signed_out" ? "Sign in again to sync." : String(e);
      share({ online: !offline, error: offline ? null : error, waiting: await waiting() });
      retry();
    } finally { running = false; }
  }

  const waiting = async () => (await local.ops()).length + (await local.dirtyDocs()).length;

  /** Sends the queue, oldest first, and does what each answer says (section 4.1 of the contract). */
  async function push() {
    for (let restamped = false; ; ) {
      const batch = firstBatch(await local.ops());
      if (!batch.length) return;
      const { results } = (await request("POST", "/sync/push", { ops: batch.map(([, op]) => op) })) as { results: Result[] };
      const answered = new Map(results.map((r) => [r.opId, r]));
      const done: IDBValidKey[] = [];
      let early = false;
      for (const [key, op] of batch) {
        const result = answered.get(op.opId);
        if (result?.status === "ok") done.push(key);
        // Stamped too far ahead: it stays queued, to be sent again.
        else if (result?.code === "clock_ahead") early = true;
        else if (result) {
          const row = await local.refuseOp(key, op, result.row ?? null);
          replace(op.collection, op.key, row);
          channel.postMessage({ replaced: { collection: op.collection, id: op.key, row } });
          share({ refused: status.refused + 1 });
        }
      }
      await local.removeOps(done);
      if (!early) continue;
      // The answer told us the server's time. Once is enough, unless that time was not to be had.
      if (restamped) throw new Error("The server says the clock of this device is ahead.");
      restamped = true;
      stamp.reset();
      for (const [collection, row] of await local.restampOps(stamp)) {
        replace(collection, row.id, row);
        channel.postMessage({ replaced: { collection, id: row.id, row } });
      }
    }
  }

  /** One request covers every collection. It asks again while one of them has more. */
  async function pull() {
    for (let more = entries.size > 0; more; ) {
      const names = [...entries.keys()];
      const cursors = Object.fromEntries(await Promise.all(names.map(async (name) => [name, await local.cursor(name)] as const)));
      const { collections } = (await request("POST", "/sync/pull", { cursors })) as { collections: Record<string, Changes> };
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

  /** A request to the server, noting how far its clock is from ours. */
  async function request(method: string, path: string, body?: unknown) {
    try {
      return await server!.request(method, path, body);
    } finally {
      const offset = server!.clockOffset();
      if (offset !== null) localStorage.setItem(offsetKey, String(offset));
    }
  }

  const replace = (name: string, id: string, row: Row | undefined) => entries.get(name)?.replace(id, row);
  const receive = (name: string, rows: Row[]) => entries.get(name)?.show(rows.map((row) => (get) => applyRow(get(row.id), row)));

  channel.onmessage = ({ data }) => {
    if (data.poke && isSyncTab) void run();
    if (data.status) setStatus(data.status);
    if (data.rows) receive(data.collection, data.rows);
    if (data.replaced) replace(data.replaced.collection, data.replaced.id, data.replaced.row);
    if (data.op) entries.get(data.op.collection)?.show([(get) => applyOp(get(data.op.key), data.op)]);
  };
  // The server says when to look. We look anyway now and then, and after trouble ever more slowly.
  let pause = FIRST_PAUSE_MS;
  let timer: ReturnType<typeof setTimeout> | undefined;
  function later(ms: number) {
    clearTimeout(timer);
    if (!stop.signal.aborted) timer = setTimeout(() => { if (isSyncTab) void run(); }, ms);
  }
  function retry() {
    later(pause);
    pause = Math.min(pause * 2, QUIET_MS);
  }

  const onWake = () => { pause = FIRST_PAUSE_MS; poke(); };
  window.addEventListener("online", onWake);
  document.addEventListener("visibilitychange", onWake);

  if (server) void navigator.locks.request(`${opts.name}:sync`, { signal: stop.signal }, async () => {
    isSyncTab = true;
    void run();
    const unlisten = docs.listen(() => void run());
    await new Promise((r) => stop.signal.addEventListener("abort", r, { once: true }));
    unlisten();
  }).catch(() => undefined);

  return {
    collection,
    openDoc: docs.open,
    readDoc: docs.read,
    makeCopy: () => makeCopy(opts.name, local),
    restoreCopy,
    readCopy: async (text: string) => {
      const copy = readCopy(text);
      return { copy, missing: missingFrom(copy, await local.allRows()) };
    },
    status: () => status,
    onStatus: (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; },
    close: () => {
      stop.abort(); clearTimeout(timer);
      window.removeEventListener("online", onWake);
      document.removeEventListener("visibilitychange", onWake);
      channel.close(); docs.close(); local.close();
    },
  };
}

type Result = { opId: string; status: "ok" } | { opId: string; status: "refused"; code: string; row: Row | null };

/** At most 200 ops, and well under the 1 MB a request may have. */
function firstBatch(ops: [IDBValidKey, Op][]) {
  const encoder = new TextEncoder();
  let bytes = 0;
  return ops.slice(0, 200).filter(([, op], i) => (bytes += encoder.encode(JSON.stringify(op)).length) < 900_000 || i === 0);
}
