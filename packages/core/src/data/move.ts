import { saveDoc, savedDocs } from "./docs.ts";
import { openLocalDb } from "./local-db.ts";
import type { Op, Row } from "./merge.ts";

/** A row as changes again: one for each moment its fields were written, with their own stamps. */
function opsOf(collection: string, row: Row): Op[] {
  const fields = new Map<string, Op["fields"]>();
  for (const [name, at] of Object.entries(row._at)) fields.set(at, { ...fields.get(at), [name]: row[name] });
  return [...fields].map(([at, written]) => ({ opId: crypto.randomUUID(), collection, key: row.id, fields: written, at }));
}

/**
 * What was written before signing in goes into the person's workspace, ready to be sent. It happens
 * once. The old storage is left as it is, and doing it again after a crash changes nothing.
 */
export async function moveNotes(from: string, to: string) {
  const done = `${from}:moved`;
  if (localStorage.getItem(done)) return;
  const source = await openLocalDb(from);
  const target = await openLocalDb(to);
  try {
    for (const [collection, row] of await source.allRows()) for (const op of opsOf(collection, row)) await target.saveOp(op);
    for (const [id, update] of await savedDocs(from)) {
      await saveDoc(to, id, update);
      await target.markDocDirty(id);
    }
    localStorage.setItem(done, new Date().toISOString());
  } finally {
    source.close();
    target.close();
  }
}
