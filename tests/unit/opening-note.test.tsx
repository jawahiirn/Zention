import { cleanup, render } from "@testing-library/react";
import { slateToDeterministicYjsState } from "@platejs/yjs";
import { afterEach, expect, test } from "vitest";
import * as Y from "yjs";
import { NoteEditor } from "../../modules/notes/src/editor.tsx";
import { CoreProvider } from "../../packages/core/src/index.ts";

afterEach(cleanup);

test("text from another device shows, whatever moment it arrives while a note opens", async () => {
  const other = new Y.Doc();
  Y.applyUpdate(other, await slateToDeterministicYjsState("n1", [{ type: "p", children: [{ text: "" }] }]));
  const paragraph = other.get("content", Y.XmlText).toDelta()[0].insert as Y.XmlText;
  paragraph.insert(0, "from elsewhere");
  const update = Y.encodeStateAsUpdate(other);

  const none: never[] = [];
  const missed: number[] = [];
  for (let ms = 0; ms <= 20; ms += 0.5) {
    const ydoc = new Y.Doc();
    const doc = { id: "n1", ydoc, ready: Promise.resolve(), release() {} };
    const core = { openDoc: () => doc, subscribe: () => () => {}, blocks: () => none, modules: () => none };
    const { container, unmount } = render(<CoreProvider core={core as never}><NoteEditor id="n1" /></CoreProvider>);
    const until = performance.now() + ms;
    while (performance.now() < until) await new Promise((r) => setImmediate(r));
    Y.applyUpdate(ydoc, update, "another device");
    await new Promise((r) => setTimeout(r, 40));
    if (!container.textContent!.includes("from elsewhere")) missed.push(ms);
    unmount();
  }
  expect(missed).toEqual([]);
});
