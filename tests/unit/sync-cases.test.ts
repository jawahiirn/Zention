import { describe, expect, test } from "vitest";
import contract from "../../docs/api/sync-cases.json" with { type: "json" };
import { applyOp, applyRow, createClock, type Op, type Row } from "../../packages/core/src/data/merge.ts";

// The API runs the same file, so the two projects cannot drift apart. See docs/api/contract.md.
const orders = <T,>(list: T[]): T[][] => (list.length < 2 ? [list] : list.flatMap((x, i) => orders(list.toSpliced(i, 1)).map((rest) => [x, ...rest])));

describe("the contract's merge cases", () => {
  test.each(contract.merge)("$name", ({ before, ops, after }) => {
    const start = (before ?? undefined) as Row | undefined;
    for (const order of orders(ops as unknown as Op[])) {
      const once = order.reduce<Row | undefined>(applyOp, start)!;
      expect(once).toEqual(after);
      expect(order.reduce<Row | undefined>(applyOp, once)).toEqual(after);
      expect(applyRow(start, once)).toEqual(after); // the same result when it arrives as a row
    }
  });
});

test("our stamps have the contract's form", () => {
  const clock = createClock("4f1d2c3b", () => 1_798_500_000_000);
  expect([clock(), clock()]).toEqual([expect.stringMatching(/^[0-9a-z]{9}-0000-[0-9a-f]{8}$/), expect.stringMatching(/^[0-9a-z]{9}-0001-[0-9a-f]{8}$/)]);
});
