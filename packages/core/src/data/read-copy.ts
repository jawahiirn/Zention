import { COPY_FORMAT, type NotesCopy } from "./copy.ts";
import type { Fields, Row } from "./merge.ts";

/** A row the file has and this device does not. */
export type Missing = { collection: string; row: Row };

/** Reads a saved copy, or says in plain words why it cannot be used. Changes nothing. */
export function readCopy(text: string): NotesCopy {
  let copy: unknown;
  try { copy = JSON.parse(text); } catch { throw new Error("This file is damaged, or it is not a Zention copy."); }
  if (!isObject(copy) || copy.app !== "zention") throw new Error("This file is not a Zention copy.");
  const { format, rows, docs } = copy;
  if (typeof format === "number" && format > COPY_FORMAT) throw new Error("This copy was made by a newer version of Zention. Update the app, then open it again.");
  const sound = format === COPY_FORMAT
    && isObject(rows) && Object.values(rows).every((list) => Array.isArray(list) && list.every((row) => isObject(row) && typeof row.id === "string" && isObject(row._at)))
    && isObject(docs) && Object.values(docs).every(isBase64);
  if (!sound) throw new Error("This copy is damaged.");
  return copy as NotesCopy;
}

/** What would come back: rows of the file that are not on the device and were not deleted. */
export function missingFrom(copy: NotesCopy, onDevice: readonly (readonly [collection: string, row: Row])[]): Missing[] {
  const here = new Set(onDevice.map(([collection, row]) => `${collection}/${row.id}`));
  return Object.entries(copy.rows).flatMap(([collection, rows]) =>
    rows.filter((row) => row.deleted !== true && !here.has(`${collection}/${row.id}`)).map((row) => ({ collection, row })));
}

/**
 * The changes that bring a row of a copy onto the device: each field the file has a newer stamp for,
 * grouped by stamp. Bringing the same copy back again gives nothing.
 */
export function changesFor(current: Row | undefined, row: Row): { at: string; fields: Fields }[] {
  const { id: _, _at, ...fields } = row;
  const byStamp = new Map<string, Fields>();
  for (const [name, value] of Object.entries(fields)) {
    const at = _at[name];
    if (!at || (current?._at[name] ?? "") >= at) continue;
    byStamp.set(at, { ...byStamp.get(at), [name]: value });
  }
  return [...byStamp].map(([at, changed]) => ({ at, fields: changed }));
}

const isObject = (value: unknown): value is Record<string, unknown> => !!value && typeof value === "object" && !Array.isArray(value);
const isBase64 = (value: unknown) => typeof value === "string" && value.length % 4 === 0 && /^[A-Za-z0-9+/]*={0,2}$/.test(value);
