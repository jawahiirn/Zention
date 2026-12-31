import { cleanup, render } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import { Cover, SCENES, sceneOf } from "../../packages/design/src/index.ts";

afterEach(cleanup);

test("every scene draws, and a name this app does not know is no scene", () => {
  for (const { scene } of SCENES) expect(render(<Cover scene={scene} />).container.querySelectorAll("svg *").length).toBeGreaterThan(5);
  expect(sceneOf("shelf")).toBe("shelf");
  expect(sceneOf("a-file-id")).toBeUndefined();
  expect(sceneOf(null)).toBeUndefined();
});

test("the balcony grows: small plants first, and ripe fruit at the end", () => {
  const draw = (growth: 0 | 1 | 2) => render(<Cover scene="balcony" growth={growth} />).container.innerHTML;
  expect(draw(0)).toContain("scale(0.4)");
  expect(draw(1).match(/<circle/g)).toHaveLength(1); // the sun, once, however wide the scene is repeated
  expect(draw(2).match(/<circle/g)).toHaveLength(46); // and three fruit on each pot of the three repeats
});

test("every scene has three different steps", () => {
  for (const { scene } of SCENES) expect(new Set(([0, 1, 2] as const).map((growth) => render(<Cover scene={scene} growth={growth} />).container.innerHTML.replace(/data-growth="."/, ""))).size).toBe(3);
});
