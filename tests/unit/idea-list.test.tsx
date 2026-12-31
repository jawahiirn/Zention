import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";

const rows: ({ id: string } & Record<string, unknown>)[] = [];
const write = vi.fn(async (id: string, fields: object) => {
  const row = rows.find((r) => r.id === id);
  if (row) Object.assign(row, fields); else rows.push({ id, ...fields });
});
vi.mock("../../packages/core/src/index.ts", () => ({ useCollection: () => ({ rows, ready: true, write }) }));

const { ideasIn, useIdeaList } = await import("../../modules/notes/src/idea-list.ts");

afterEach(() => { cleanup(); vi.useRealTimers(); rows.length = 0; write.mockClear(); });
const idea = (id: string, words: string, stage = "Spark") => ({ type: "notes.idea", data: { id, stage }, children: [{ text: words }] });

test("ideas are found wherever they are in the page", () => {
  expect(ideasIn([{ type: "blockquote", children: [idea("a", " One ", "Done")] }, idea("b", "Two", "nonsense")]))
    .toEqual([{ id: "a", text: "One", stage: "Done" }, { id: "b", text: "Two", stage: "Spark" }]);
});

test("the list follows a moment after writing stops, and only what changed is written", () => {
  vi.useFakeTimers();
  const { result } = renderHook(() => useIdeaList("note"));
  act(() => { result.current([idea("a", "Cl")]); result.current([idea("a", "Clay")]); });
  expect(write).not.toHaveBeenCalled();
  act(() => void vi.advanceTimersByTime(500));
  expect(write.mock.calls).toEqual([["a", { noteId: "note", text: "Clay", stage: "Spark", removed: false }]]);

  write.mockClear();
  act(() => { result.current([idea("a", "Clay")]); vi.advanceTimersByTime(500); });
  expect(write).not.toHaveBeenCalled();
});

test("an idea taken out of the page is marked, and one that never arrived is left alone", () => {
  rows.push({ id: "elsewhere", noteId: "note", text: "Not here yet", stage: "Spark", removed: false });
  const { result, unmount } = renderHook(() => useIdeaList("note"));
  result.current([idea("a", "Clay")]);
  result.current([]);
  unmount(); // leaving the page saves at once
  expect(write.mock.calls).toEqual([["a", { removed: true }]]);
});
