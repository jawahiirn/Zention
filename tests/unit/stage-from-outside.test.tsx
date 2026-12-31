import { YjsPlugin } from "@platejs/yjs/react";
import { createPlateEditor } from "platejs/react";
import { expect, test } from "vitest";
import * as Y from "yjs";
import { ideasInDoc, setStageInDoc } from "../../modules/notes/src/doc-ideas.ts";
import { createPlugins } from "../../modules/notes/src/editor.tsx";

// Can the stage be changed in a page that no editor has open, while another device writes in it?
async function editorOn(ydoc: Y.Doc, value?: object[]) {
  const editor = createPlateEditor({ plugins: createPlugins([], { ydoc }), skipInitialization: true });
  await editor.getApi(YjsPlugin).yjs.init({ id: "doc", autoConnect: false, value: value as never });
  return editor;
}
const copy = (from: Y.Doc) => { const to = new Y.Doc(); Y.applyUpdate(to, Y.encodeStateAsUpdate(from)); return to; };
const merge = (a: Y.Doc, b: Y.Doc) => { Y.applyUpdate(a, Y.encodeStateAsUpdate(b)); Y.applyUpdate(b, Y.encodeStateAsUpdate(a)); };

async function twoDevices() {
  const here = new Y.Doc();
  await editorOn(here, [{ type: "p", children: [{ text: "above" }] }, { type: "notes.idea", data: { id: "i1", stage: "Spark" }, children: [{ text: "clay pots" }] }]);
  const there = copy(here);
  return { here, there, writing: await editorOn(there) };
}

test("the stage changes, and what another device typed meanwhile is kept", async () => {
  const { here, there, writing } = await twoDevices();
  writing.tf.insertText(" from the market", { at: { path: [1, 0], offset: 9 } });
  writing.tf.insertText("typed ", { at: { path: [0, 0], offset: 0 } });
  await new Promise((r) => setTimeout(r, 0));

  expect(setStageInDoc(here, "i1", "Done")).toBe(true);
  merge(here, there);
  for (const doc of [here, there]) expect(ideasInDoc(doc)).toEqual([{ id: "i1", text: "clay pots from the market", stage: "Done" }]);
  const reopened = await editorOn(copy(here));
  expect(reopened.children).toMatchObject([{ children: [{ text: "typed above" }] }, { type: "notes.idea", data: { id: "i1", stage: "Done" } }]);
});

test("if both change the stage, one of them wins on both devices and no words are lost", async () => {
  const { here, there, writing } = await twoDevices();
  writing.tf.setNodes({ data: { id: "i1", stage: "Doing" } }, { at: [1] });
  await new Promise((r) => setTimeout(r, 0));
  setStageInDoc(here, "i1", "Shaping");
  merge(here, there);
  expect(ideasInDoc(here)).toEqual(ideasInDoc(there));
  expect(["Doing", "Shaping"]).toContain(ideasInDoc(here)[0]!.stage);
  expect(ideasInDoc(here)[0]!.text).toBe("clay pots");
});

test("an idea that is not in the text is not changed", async () => {
  const { here } = await twoDevices();
  expect(setStageInDoc(here, "gone", "Done")).toBe(false);
  expect(setStageInDoc(new Y.Doc(), "i1", "Done")).toBe(false);
});
