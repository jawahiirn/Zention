import { cleanup, render } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import { Disc, type DiscState } from "../../packages/design/src/index.ts";

afterEach(cleanup);
const draw = (state: DiscState) => render(<Disc state={state} />).container.querySelector("svg")!;
const wedge = (disc: SVGElement) => disc.querySelector('[data-slot="disc-wedge"]')?.getAttribute("stroke-dasharray");

test("the disc fills as something gets further, and ends with a tick", () => {
  expect((["empty", "third", "half", "two-thirds"] as const).map((state) => wedge(draw(state)))).toEqual(["0 6", "2 6", "3 6", "4 6"]);
  expect(draw("full").querySelector('[data-slot="disc-tick"]')).toBeTruthy();
});

test("offline is a dashed ring and a problem has its own colour, with nothing filled", () => {
  expect(draw("dashed").querySelector("circle")!.getAttribute("stroke-dasharray")).toBe("3 2.7");
  expect(wedge(draw("dashed"))).toBeUndefined();
  expect(draw("problem").classList.contains("text-destructive")).toBe(true);
  expect(wedge(draw("problem"))).toBeUndefined();
});

test("screen readers skip it, so the word beside it is what they read", () => {
  expect(draw("half").getAttribute("aria-hidden")).toBe("true");
});
