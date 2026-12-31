import { expect, test } from "vitest";
import { pageTree } from "../../modules/notes/src/tree.ts";

const page = (id: string, parentId: string | null = null, deleted = false) => ({ id, parentId, deleted, createdAt: id.charCodeAt(0) });
const ids = (pages: { id: string }[]) => pages.map((p) => p.id);

test("pages sit inside one another, newest first, and go to the trash together", () => {
  const tree = pageTree([page("a"), page("b", "a"), page("c", "b"), page("d", "a", true), page("e", "d")]);
  expect(ids(tree.inside("a"))).toEqual(["b"]);
  expect(ids(tree.above(tree.get("c")!))).toEqual(["b", "a"]);
  expect(tree.trashed(tree.get("e")!)).toBe(true);
  expect(tree.inside("d")).toEqual([]);
});

test("a parent that is not here, and pages inside each other, show at the top", () => {
  const tree = pageTree([page("a", "b"), page("b", "a"), page("c", "a"), page("d", "nowhere")]);
  expect(ids(tree.inside(null))).toEqual(["d", "b", "a"]);
  expect(ids(tree.inside("a"))).toEqual(["c"]);
});
