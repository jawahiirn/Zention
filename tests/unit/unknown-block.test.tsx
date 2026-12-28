import { cleanup, waitFor } from "@testing-library/react";
import { YjsPlugin } from "@platejs/yjs/react";
import { createPlateEditor } from "platejs/react";
import { afterEach, expect, test } from "vitest";
import * as Y from "yjs";
import type { BlockDef } from "../../packages/core/src/index.ts";
import { createPlugins } from "../../modules/notes/src/editor.tsx";

afterEach(cleanup);
const idea: BlockDef = { type: "notes.idea", label: "Idea", initial: {}, View: ({ children }) => <div>{children}</div> };
const value = [{ type: "p", children: [{ text: "before" }] }, { type: "notes.idea", data: { stage: "Doing" }, children: [{ text: "my idea" }] }];

async function open(ydoc: Y.Doc, blocks: BlockDef[], initial?: typeof value) {
  const editor = createPlateEditor({ plugins: createPlugins(blocks, { ydoc }), skipInitialization: true });
  await editor.getApi(YjsPlugin).yjs.init({ id: "doc", autoConnect: false, value: initial });
  return editor;
}

test("editing without a block's module keeps that block and its data", async () => {
  const ydoc = new Y.Doc();
  await open(ydoc, [idea], value);

  const other = new Y.Doc();
  Y.applyUpdate(other, Y.encodeStateAsUpdate(ydoc));
  const without = await open(other, []);
  without.tf.insertText("typed ", { at: { path: [0, 0], offset: 0 } });
  await waitFor(() => expect(JSON.stringify(without.children)).toContain("typed before"));
  await new Promise((r) => setTimeout(r, 50));

  const again = new Y.Doc();
  Y.applyUpdate(again, Y.encodeStateAsUpdate(other));
  const back = await open(again, [idea]);
  expect(back.children[0]).toMatchObject({ children: [{ text: "typed before" }] });
  expect(back.children[1]).toMatchObject({ type: "notes.idea", data: { stage: "Doing" }, children: [{ text: "my idea" }] });
});

test("two devices opening the same empty page do not duplicate it", async () => {
  const a = new Y.Doc(), b = new Y.Doc();
  await open(a, []); await open(b, []);
  Y.applyUpdate(a, Y.encodeStateAsUpdate(b));
  const merged = await open(a, []);
  expect(merged.children).toHaveLength(1);
});
