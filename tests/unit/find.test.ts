import { expect, test } from "vitest";
import { find } from "../../modules/notes/src/find.ts";

const pages = [{ id: "a", title: "Balcony garden" }, { id: "b", title: "Seeds" }];
const texts = new Map([["b", `${"long ago ".repeat(10)}we bought Basil for the balcony`]]);

test("pages are found by title or by their words, whatever the capitals", () => {
  expect(find(pages, texts, "BALCONY").map((r) => r.id)).toEqual(["a", "b"]);
  expect(find(pages, texts, "basil")[0]!.snippet).toMatch(/^….*Basil for the balcony$/);
  expect(find(pages, texts, "  ")).toEqual([]);
  expect(find(pages, texts, "tomato")).toEqual([]);
});
