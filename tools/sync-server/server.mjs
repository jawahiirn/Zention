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
  CREATE TABLE IF NOT EXISTS workspace_rows (workspace TEXT, collection TEXT, key TEXT, seq INTEGER, row TEXT, PRIMARY KEY (workspace, collection, key));
  CREATE INDEX IF NOT EXISTS workspace_rows_seq ON workspace_rows (workspace, collection, seq);
  CREATE TABLE IF NOT EXISTS docs (name TEXT PRIMARY KEY, state BLOB);
`);
const getRow = db.prepare("SELECT row FROM workspace_rows WHERE workspace = ? AND collection = ? AND key = ?");
const putRow = db.prepare("INSERT INTO workspace_rows VALUES (?1, ?2, ?3, ?4, ?5) ON CONFLICT DO UPDATE SET seq = ?4, row = ?5");
const maxSeq = db.prepare("SELECT coalesce(max(seq), 0) AS n FROM workspace_rows");
const since = db.prepare("SELECT seq, row FROM workspace_rows WHERE workspace = ? AND collection = ? AND seq > ? ORDER BY seq LIMIT 501");
const getDoc = db.prepare("SELECT state FROM docs WHERE name = ?");
const putDoc = db.prepare("INSERT INTO docs VALUES (?1, ?2) ON CONFLICT DO UPDATE SET state = ?2");

// The refusals of the real API that the app must handle. Not all of its rules.
function refusal(op) {
  if (!Object.keys(op.fields).every((name) => /^[_a-zA-Z][a-zA-Z0-9]*$/.test(name))) return "invalid";
  if (parseInt(op.at, 36) > Date.now() + 5 * 60_000) return "clock_ahead";
}

function push(workspace, ops) {
  const results = [];
  db.exec("BEGIN IMMEDIATE");
  try {
    for (const op of ops) {
      const stored = getRow.get(workspace, op.collection, op.key);
      const before = stored && JSON.parse(stored.row);
      const code = refusal(op);
      results.push(code ? { opId: op.opId, status: "refused", code, row: before ?? null } : { opId: op.opId, status: "ok" });
      if (code) continue;
      const after = applyOp(before, op);
      // An op that changes nothing was already applied.
      if (after !== before) putRow.run(workspace, op.collection, op.key, maxSeq.get().n + 1, JSON.stringify(after));
    }
    db.exec("COMMIT");
  } catch (e) { db.exec("ROLLBACK"); throw e; }
  return results;
}

function pull(workspace, cursors) {
  return Object.fromEntries(Object.entries(cursors).map(([collection, cursor]) => {
    const found = since.all(workspace, collection, Number(cursor ?? 0));
    const page = found.slice(0, 500);
    const next = String(page.at(-1)?.seq ?? cursor ?? 0);
    return [collection, { rows: page.map((r) => JSON.parse(r.row)), next, more: found.length > page.length }];
  }));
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
        "x-server-time": String(Date.now()),
        "access-control-expose-headers": "x-server-time",
        ...(/^http:\/\/localhost:\d+$/.test(origin) && { "access-control-allow-origin": origin, "access-control-allow-headers": "content-type" }),
      });
      response.end(JSON.stringify(data));
    };
    const [, workspace, action] = /^\/v1\/workspaces\/([^/]+)\/sync\/(push|pull)$/.exec(url.pathname) ?? [];
    try {
      if (request.method === "OPTIONS") send(200, {});
      else if (request.method === "POST" && action === "push") { send(200, { results: push(workspace, (await body(request)).ops) });
        server.hocuspocus.documents.get(`${workspace}/_changes`)?.broadcastStateless("changed");
      }
      else if (request.method === "POST" && action === "pull") send(200, { collections: pull(workspace, (await body(request)).cursors) });
      else send(404, { error: "Not found" });
    } catch (e) { console.error(e); send(400, { error: String(e) }); }
    throw null; // tells Hocuspocus the request is answered
  },
  // As the real API: a page's text is refused until its row has arrived.
  async onAuthenticate({ documentName }) {
    const [workspace, collection, key] = documentName.split("/");
    if (collection !== "_changes" && !getRow.get(workspace, collection, key)) throw { reason: "unknown_row" };
  },
  async onLoadDocument({ documentName, document }) {
    const saved = getDoc.get(documentName);
    if (saved) Y.applyUpdate(document, saved.state);
  },
  async onStoreDocument({ documentName, document }) { putDoc.run(documentName, Y.encodeStateAsUpdate(document)); },
  // As the real API: a device asks, and is answered when the text is stored.
  async onStateless({ connection, document, payload }) {
    const { type, id } = JSON.parse(payload);
    if (type !== "store") return;
    putDoc.run(document.name, Y.encodeStateAsUpdate(document));
    connection.sendStateless(JSON.stringify({ type: "stored", id }));
  },
});
await server.listen();
console.log(`Sync server for development on http://localhost:${port}`);
