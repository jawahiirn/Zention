/**
 * Development sync server. It has NO sign-in and must never be put online.
 * It exists to prove the sync rules before they move into the real NestJS API.
 */
import { DatabaseSync } from "node:sqlite";
import { Server } from "@hocuspocus/server";
import * as Y from "yjs";
import { applyOp } from "../../packages/core/src/data/merge.ts";

const port = Number(process.env.PORT ?? 5190);
const db = new DatabaseSync(process.env.DB ?? ":memory:");
db.exec(`
  CREATE TABLE IF NOT EXISTS rows (collection TEXT, key TEXT, seq INTEGER, row TEXT, PRIMARY KEY (collection, key));
  CREATE INDEX IF NOT EXISTS rows_seq ON rows (collection, seq);
  CREATE TABLE IF NOT EXISTS docs (name TEXT PRIMARY KEY, state BLOB);
`);
const getRow = db.prepare("SELECT row FROM rows WHERE collection = ? AND key = ?");
const putRow = db.prepare("INSERT INTO rows VALUES (?1, ?2, ?3, ?4) ON CONFLICT DO UPDATE SET seq = ?3, row = ?4");
const maxSeq = db.prepare("SELECT coalesce(max(seq), 0) AS n FROM rows");
const since = db.prepare("SELECT seq, row FROM rows WHERE collection = ? AND seq > ? ORDER BY seq LIMIT 501");
const getDoc = db.prepare("SELECT state FROM docs WHERE name = ?");
const putDoc = db.prepare("INSERT INTO docs VALUES (?1, ?2) ON CONFLICT DO UPDATE SET state = ?2");

function push(ops) {
  db.exec("BEGIN IMMEDIATE");
  try {
    for (const op of ops) {
      const stored = getRow.get(op.collection, op.key);
      const before = stored && JSON.parse(stored.row);
      const after = applyOp(before, op);
      // An op that changes nothing was already applied.
      if (after !== before) putRow.run(op.collection, op.key, maxSeq.get().n + 1, JSON.stringify(after));
    }
    db.exec("COMMIT");
  } catch (e) { db.exec("ROLLBACK"); throw e; }
}

function pull(collection, from) {
  const found = since.all(collection, from);
  const page = found.slice(0, 500);
  return { rows: page.map((r) => JSON.parse(r.row)), next: page.at(-1)?.seq ?? from, more: found.length > page.length };
}

async function body(request) {
  const chunks = [];
  let size = 0;
  for await (const c of request) { size += c.length; if (size > 5_000_000) throw new Error("Too large"); chunks.push(c); }
  return JSON.parse(Buffer.concat(chunks).toString());
}

const server = new Server({
  port, address: "127.0.0.1", quiet: true, debounce: 200,
  async onRequest({ request, response }) {
    const url = new URL(request.url, "http://localhost");
    const origin = request.headers.origin ?? "";
    const send = (status, data) => {
      response.writeHead(status, {
        "content-type": "application/json",
        ...(/^http:\/\/localhost:\d+$/.test(origin) && { "access-control-allow-origin": origin, "access-control-allow-headers": "content-type" }),
      });
      response.end(JSON.stringify(data));
    };
    try {
      if (request.method === "OPTIONS") send(200, {});
      else if (request.method === "POST" && url.pathname === "/sync/push") { push((await body(request)).ops); send(200, { ok: true }); }
      else if (url.pathname === "/sync/pull") send(200, pull(url.searchParams.get("collection"), Number(url.searchParams.get("since")) || 0));
      else send(404, { error: "Not found" });
    } catch (e) { console.error(e); send(400, { error: String(e) }); }
    throw null; // tells Hocuspocus the request is answered
  },
  async onLoadDocument({ documentName, document }) {
    const saved = getDoc.get(documentName);
    if (saved) Y.applyUpdate(document, saved.state);
  },
  async onStoreDocument({ documentName, document }) { putDoc.run(documentName, Y.encodeStateAsUpdate(document)); },
});
await server.listen();
console.log(`Sync server for development on http://localhost:${port}`);
