import { applyOp, applyRow, type Op, type Row } from "./merge.ts";

/**
 * Everything kept on the device except page text. IndexedDB runs these transactions one after
 * another across all tabs, so tabs cannot overwrite each other's changes.
 */
export type LocalDb = Awaited<ReturnType<typeof openLocalDb>>;

export async function openLocalDb(name: string) {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open(name, 1);
    req.onupgradeneeded = () => {
      req.result.createObjectStore("rows"); // key: [collection, id]
      req.result.createObjectStore("ops", { autoIncrement: true });
      req.result.createObjectStore("positions");
      req.result.createObjectStore("dirtyDocs");
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
    req.onblocked = () => reject(new Error("Another tab is still using an older version of the app. Close it and try again."));
  });
  // Let a newer version of the app upgrade the store instead of waiting for this tab.
  db.onversionchange = () => db.close();

  const write = (stores: string[], run: (tx: IDBTransaction) => void, durability: IDBTransactionDurability = "relaxed") =>
    new Promise<void>((resolve, reject) => {
      const tx = db.transaction(stores, "readwrite", { durability });
      run(tx);
      tx.oncomplete = () => resolve();
      tx.onerror = tx.onabort = () => reject(tx.error);
    });

  const all = <T>(store: string, range?: IDBKeyRange) =>
    new Promise<[IDBValidKey, T][]>((resolve, reject) => {
      const s = db.transaction(store).objectStore(store);
      const keys = s.getAllKeys(range);
      const values = s.getAll(range);
      values.onsuccess = () => resolve(keys.result.map((k, i) => [k, values.result[i] as T]));
      values.onerror = () => reject(values.error);
    });

  const mergeInto = (tx: IDBTransaction, collection: string, id: string, merge: (current: Row | undefined) => Row) => {
    const rows = tx.objectStore("rows");
    const req = rows.get([collection, id]);
    req.onsuccess = () => {
      const next = merge(req.result as Row | undefined);
      if (next !== req.result) rows.put(next, [collection, id]);
    };
  };

  return {
    rows: async (collection: string) => (await all<Row>("rows", IDBKeyRange.bound([collection], [collection, []]))).map(([, row]) => row),
    /** Which collection a row is in. Page text is known only by the row's id. */
    collectionOf: (id: string) =>
      new Promise<string | null>((resolve, reject) => {
        const req = db.transaction("rows").objectStore("rows").getAllKeys();
        req.onsuccess = () => resolve((req.result as [string, string][]).find(([, key]) => key === id)?.[0] ?? null);
        req.onerror = () => reject(req.error);
      }),
    /** The rows of every collection, each with the name of its collection. */
    allRows: async () => (await all<Row>("rows")).map(([key, row]) => [(key as [string, string])[0], row] as const),
    /** Saves a change and queues it for sending in one step, so there is never one without the other. */
    saveOp: (op: Op) =>
      write(["rows", "ops"], (tx) => {
        tx.objectStore("ops").add(op);
        mergeInto(tx, op.collection, op.key, (current) => applyOp(current, op));
      }, "strict"),
    /** Saves rows from the server together with how far we have read. */
    saveRows: (collection: string, rows: Row[], cursor: string) =>
      write(["rows", "positions"], (tx) => {
        for (const row of rows) mergeInto(tx, collection, row.id, (current) => applyRow(current, row));
        tx.objectStore("positions").put(cursor, collection);
      }),
    /** How far we have read a collection, as the server worded it. `null` means not at all. */
    cursor: (collection: string) =>
      new Promise<string | null>((resolve, reject) => {
        const req = db.transaction("positions").objectStore("positions").get(collection);
        req.onsuccess = () => resolve(typeof req.result === "string" ? req.result : null);
        req.onerror = () => reject(req.error);
      }),
    ops: () => all<Op>("ops"),
    /**
     * Takes a refused op out of the queue, and puts the server's row in place of ours, with the
     * changes still waiting for it applied again. Gives the row as it is now.
     */
    refuseOp: (key: IDBValidKey, op: Op, server: Row | null) => {
      let row: Row | undefined;
      return write(["rows", "ops"], (tx) => {
        const ops = tx.objectStore("ops");
        ops.delete(key);
        const waiting = ops.getAll();
        waiting.onsuccess = () => {
          row = (waiting.result as Op[]).filter((o) => o.collection === op.collection && o.key === op.key).reduce(applyOp, server ?? undefined);
          const rows = tx.objectStore("rows");
          if (row) rows.put(row, [op.collection, op.key]);
          else rows.delete([op.collection, op.key]);
        };
      }, "strict").then(() => row);
    },
    /**
     * Gives every waiting op a new stamp, in the same order, and rows the same stamps for what those
     * ops wrote. Gives back the rows that changed, each with the name of its collection.
     */
    restampOps: (stamp: () => string) => {
      const changed = new Map<string, [string, Row]>();
      return write(["rows", "ops"], (tx) => {
        const store = tx.objectStore("ops");
        const keys = store.getAllKeys();
        const ops = store.getAll();
        ops.onsuccess = () => (ops.result as Op[]).forEach((op, i) => {
          const at = stamp();
          store.put({ ...op, at }, keys.result[i]);
          const rows = tx.objectStore("rows");
          const req = rows.get([op.collection, op.key]);
          req.onsuccess = () => {
            const row = req.result as Row | undefined;
            const stale = row ? Object.keys(op.fields).filter((name) => row._at[name] === op.at) : [];
            if (!row || !stale.length) return;
            const next = { ...row, _at: { ...row._at, ...Object.fromEntries(stale.map((name) => [name, at])) } };
            rows.put(next, [op.collection, op.key]);
            changed.set(`${op.collection}/${op.key}`, [op.collection, next]);
          };
        });
      }, "strict").then(() => [...changed.values()]);
    },
    removeOps: (keys: IDBValidKey[]) => write(["ops"], (tx) => keys.forEach((k) => tx.objectStore("ops").delete(k))),
    markDocDirty: (id: string) => write(["dirtyDocs"], (tx) => tx.objectStore("dirtyDocs").put({ token: crypto.randomUUID(), at: Date.now() }, id)),
    dirtyDocs: () => all<{ token: string; at: number }>("dirtyDocs"),
    clearDocDirty: (id: string, token: string) =>
      write(["dirtyDocs"], (tx) => {
        const s = tx.objectStore("dirtyDocs");
        const req = s.get(id);
        req.onsuccess = () => { if (req.result?.token === token) s.delete(id); };
      }),
    close: () => db.close(),
  };
}
