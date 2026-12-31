import { savedDocs } from "./docs.ts";
import type { LocalDb } from "./local-db.ts";
import type { Row } from "./merge.ts";

/** Raise this when the file changes in a way that an older app would read wrongly. */
export const COPY_FORMAT = 1;

/**
 * The contents of the copy that a person keeps as a file. Rows keep their stamps and page text is a
 * Yjs update (in base64), so bringing a copy back can merge with what is there. Nothing about sign-in.
 */
export type NotesCopy = {
  app: "zention";
  format: number;
  madeAt: string;
  /** By collection name. Deleted rows are included. */
  rows: Record<string, Row[]>;
  /** By page id. */
  docs: Record<string, string>;
};

/** Everything saved on this device, from every module, whether or not the module is running. */
export async function makeCopy(dbName: string, local: LocalDb): Promise<NotesCopy> {
  const rows: NotesCopy["rows"] = {};
  for (const [collection, row] of await local.allRows()) (rows[collection] ??= []).push(row);
  const docs = Object.fromEntries((await savedDocs(dbName)).map(([id, update]) => [id, toBase64(update)]));
  return { app: "zention", format: COPY_FORMAT, madeAt: new Date().toISOString(), rows, docs };
}

const toBase64 = (bytes: Uint8Array) => btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(""));
