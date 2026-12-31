import { YjsPlugin } from "@platejs/yjs/react";
import { createPlateEditor } from "platejs/react";
import { expect, test } from "vitest";
import * as Y from "yjs";
import { hasText, ideasInDoc } from "../../modules/notes/src/doc-ideas.ts";
import { createPlugins } from "../../modules/notes/src/editor.tsx";

test("the ideas of a closed page are read from its text, and old ones get an id that stays", async () => {
  const ydoc = new Y.Doc();
  expect(hasText(ydoc)).toBe(false);
  // Written as it was before ideas had ids: no id plugin has touched it.
  const value = [
    { type: "p", children: [{ text: "not an idea" }] },
    { type: "blockquote", children: [{ type: "notes.idea", data: { stage: "Doing" }, children: [{ text: "Clay " }, { text: "pots", bold: true }] }] },
  ];
  const editor = createPlateEditor({ plugins: createPlugins([], { ydoc }).filter((p) => p.key !== "notes.ideaIds"), skipInitialization: true });
  await editor.getApi(YjsPlugin).yjs.init({ id: "doc", autoConnect: false, value });

  const [first] = ideasInDoc(ydoc);
  expect(first).toEqual({ id: expect.any(String), text: "Clay pots", stage: "Doing" });
  expect(hasText(ydoc)).toBe(true);
  expect(ideasInDoc(ydoc)).toEqual([first]);
});
