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
    // Only stamps of its own: a field may be named like something every object has, such as "toString".
    const stamps = (next ?? current)?._at;
    const seen = stamps && Object.hasOwn(stamps, name) ? stamps[name] : undefined;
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

/** Section 4.3 of the contract: how far ahead of the server a stamp may be. */
const AHEAD_MS = 5 * 60_000;

/**
 * Sortable stamps: time first, then a counter, then the tab that made it. A new stamp is higher
 * than every stamp seen, so an edit made to something on the screen always beats it.
 */
export function createClock(node: string, now: () => number = Date.now) {
  let time = 0;
  let count = 0;
  const next = () => {
    const t = now();
    if (t > time) { time = t; count = 0; } else count += 1;
    return `${time.toString(36).padStart(9, "0")}-${count.toString(36).padStart(4, "0")}-${node}`;
  };
  /** Ignores a stamp too far ahead: the server would refuse ours if we went past it. */
  next.see = (stamp: string) => {
    const [t = 0, c = 0] = stamp.split("-", 2).map((part) => parseInt(part, 36));
    if (t > now() + AHEAD_MS || t < time || (t === time && c <= count)) return;
    time = t;
    count = c;
  };
  /** Forgets what it has seen, for stamping again after the server said we are ahead. */
  next.reset = () => { time = 0; count = 0; };
  return next;
}
