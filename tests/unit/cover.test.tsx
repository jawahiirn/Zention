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
