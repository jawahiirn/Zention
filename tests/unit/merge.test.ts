import { expect, test } from "vitest";
import { applyOp, applyRow, createClock, type Op, type Row } from "../../packages/core/src/data/merge.ts";

const op = (fields: Op["fields"], at: string): Op => ({ opId: at, collection: "c", key: "k", fields, at });
const fold = (ops: Op[]) => ops.reduce<Row | undefined>(applyOp, undefined);

test("every order, and every repeat, ends the same", () => {
  const a = op({ title: "A", stage: 1 }, "1"), b = op({ title: "B" }, "2"), c = op({ stage: 3 }, "3");
  const expected = { id: "k", title: "B", stage: 3, _at: { title: "2", stage: "3" } };
  for (const order of [[a, b, c], [a, c, b], [b, a, c], [b, c, a], [c, a, b], [c, b, a], [a, b, c, a, b], [c, c, b, a, a]]) expect(fold(order)).toEqual(expected);
});
test("a repeat returns the very same row", () => {
  const row = fold([op({ title: "A" }, "1")])!;
  expect(applyOp(row, op({ title: "A" }, "1"))).toBe(row);
  expect(applyRow(row, row)).toBe(row);
});
test("a field named like something every object has is still written to a row that exists", () => {
  const row = fold([op({ title: "A" }, "1"), op({ toString: "B", valueOf: 2 }, "2")]) as Record<string, unknown>;
  expect([row.toString, row.valueOf]).toEqual(["B", 2]);
});
test("reserved names cannot be written", () => {
  const row = fold([op(JSON.parse('{"id":"evil","_at":{},"__proto__":{"x":1},"title":"ok"}'), "1")])!;
  expect(row.id).toBe("k");
  expect((row as Record<string, unknown>).x).toBeUndefined();
});
test("stamps always increase, even if the computer's clock goes back", () => {
  const times = [5, 5, 3, 6];
  const clock = createClock("n", () => times.shift()!);
  const stamps = [clock(), clock(), clock(), clock()];
  expect([...stamps].sort()).toEqual(stamps);
  expect(new Set(stamps).size).toBe(4);
});

test("a new stamp is higher than any seen, but does not follow one far in the future", () => {
  const clock = createClock("aaaaaaaa", () => 1_000_000);
  const slow = createClock("bbbbbbbb", () => 1_100_000)();
  clock.see(slow);
  expect(clock() > slow).toBe(true);
  const far = createClock("bbbbbbbb", () => 9_000_000)();
  clock.see(far);
  expect(clock() < far).toBe(true);
});
