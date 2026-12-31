import { cleanup } from "@testing-library/react";
import { YjsPlugin } from "@platejs/yjs/react";
import { createPlateEditor } from "platejs/react";
import { afterEach, expect, test } from "vitest";
import * as Y from "yjs";
import { createPlugins } from "../../modules/notes/src/editor.tsx";

afterEach(cleanup);
const idea = { type: "notes.idea", data: { stage: "Doing" }, children: [{ text: "my idea" }] };

async function open(value: object[]) {
  const editor = createPlateEditor({ plugins: createPlugins([], { ydoc: new Y.Doc() }), skipInitialization: true });
  await editor.getApi(YjsPlugin).yjs.init({ id: "doc", autoConnect: false, value: value as never });
  return editor;
}
const ids = (editor: { children: unknown[] }) => (editor.children as { type: string; data?: { id?: string } }[]).filter((n) => n.type === "notes.idea").map((n) => n.data?.id);

test("each idea gets its own id, and keeps it", async () => {
  const editor = await open([{ type: "p", children: [{ text: "" }] }]);
  editor.tf.insertNodes(structuredClone(idea), { at: [1] });
  const [first] = ids(editor);
  expect(first).toEqual(expect.any(String));

  editor.tf.insertNodes({ ...structuredClone(idea), data: { stage: "Spark", id: first } }, { at: [2] });
  expect(ids(editor)).toEqual([first, expect.any(String)]);
  expect(ids(editor)[1]).not.toBe(first);
});

test("a pasted idea and the second half of a split one are new ideas", async () => {
  const editor = await open([{ type: "p", children: [{ text: "" }] }]);
  editor.tf.insertNodes(structuredClone(idea), { at: [1] });
  const [first] = ids(editor);

  editor.tf.splitNodes({ at: { path: [1, 0], offset: 2 }, match: (n) => (n as { type?: string }).type === "notes.idea" });
  expect(ids(editor)[0]).toBe(first);
  expect(new Set(ids(editor)).size).toBe(2);

  const before = ids(editor);
  editor.tf.select({ path: [0, 0], offset: 0 });
  editor.tf.insertFragment([{ ...structuredClone(idea), data: { stage: "Done", id: "from-another-note" } }] as never);
  const pasted = ids(editor).filter((id) => !before.includes(id));
  expect(pasted).not.toContain("from-another-note");
  expect(pasted).toEqual([expect.any(String)]);
});
