import { expect, test } from "vitest";
import { missingFrom, readCopy } from "../../packages/core/src/index.ts";

const row = (id: string, fields: object = {}) => ({ id, _at: { title: "1" }, title: id, ...fields });
const file = (change: object = {}) => JSON.stringify({ app: "zention", format: 1, madeAt: "2027-01-01T00:00:00Z", rows: { "notes.items": [row("here"), row("gone"), row("binned", { deleted: true })] }, docs: { gone: "AAA=" }, ...change });

test("lists only what is gone from the device and was not deleted", () => {
  const missing = missingFrom(readCopy(file()), [["notes.items", row("here")]]);
  expect(missing.map((m) => [m.collection, m.row.id])).toEqual([["notes.items", "gone"]]);
});

test("refuses a damaged file, another program's file and a newer format", () => {
  expect(() => readCopy(file().slice(0, 40))).toThrow("damaged, or it is not");
  expect(() => readCopy('{"app":"other"}')).toThrow("not a Zention copy");
  expect(() => readCopy(file({ format: 2 }))).toThrow("newer version");
  for (const broken of [{ rows: { "notes.items": [{ title: "no id" }] } }, { rows: [] }, { docs: { a: 5 } }, { docs: { a: "not base64!" } }, { format: "1" }])
    expect(() => readCopy(file(broken))).toThrow("This copy is damaged");
});
