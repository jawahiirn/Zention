/**
 * The one conflict rule, shared by devices and server.
 *
 * Every field carries the stamp of its last edit, and the higher stamp wins.
 * Merging is therefore safe to repeat and safe in any order, so a change that
 * is sent twice, or arrives late, cannot damage anything.
 */
export type Fields = Record<string, unknown>;
export type Row = Fields & { id: string; _at: Record<string, string> };

export type Op = {
  opId: string;
  collection: string;
  key: string;
  fields: Fields;
  at: string;
};

const isReserved = (name: string) => name.startsWith("_") || ["id", "constructor", "prototype"].includes(name);

/** Returns the same object when nothing changed. */
export function mergeRow(current: Row | undefined, key: string, incoming: { fields: Fields; at: Record<string, string> }): Row {
  let next: Row | undefined;
  for (const [name, value] of Object.entries(incoming.fields)) {
    const stamp = incoming.at[name];
    if (isReserved(name) || !stamp) continue;
    const seen = (next ?? current)?._at[name];
    if (seen !== undefined && seen >= stamp) continue;
    next ??= current ? { ...current, _at: { ...current._at } } : { id: key, _at: {} };
    next[name] = value;
    next._at[name] = stamp;
  }
  return next ?? current ?? { id: key, _at: {} };
}

export function applyOp(current: Row | undefined, op: Op): Row {
  const at = Object.fromEntries(Object.keys(op.fields).map((name) => [name, op.at]));
  return mergeRow(current, op.key, { fields: op.fields, at });
}

export function applyRow(current: Row | undefined, row: Row): Row {
  const { id, _at, ...fields } = row;
  return mergeRow(current, id, { fields, at: _at });
}

/** Sortable stamps: time first, then a counter, then the tab that made it. */
export function createClock(node: string, now: () => number = Date.now) {
  let time = 0;
  let count = 0;
  return () => {
    const t = now();
    if (t > time) { time = t; count = 0; } else count += 1;
    return `${time.toString(36).padStart(9, "0")}-${count.toString(36).padStart(4, "0")}-${node}`;
  };
}
