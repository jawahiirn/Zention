import { afterEach, expect, test } from "vitest";
import { applyLook, loadLook, saveLook } from "../../packages/design/src/theme.ts";

const root = document.documentElement;
afterEach(() => { localStorage.clear(); applyLook(loadLook()); });

test("a look is kept on the device and put on the whole app; plain leaves nothing behind", () => {
  saveLook({ theme: "ocean", mode: "dark", font: "serif", spacing: "roomy" });
  expect([root.dataset.theme, root.dataset.mode, root.style.getPropertyValue("--zen-density")]).toEqual(["ocean", "dark", "1.12"]);
  expect(loadLook().theme).toBe("ocean");

  saveLook({ theme: "own", mode: "device", font: "instrument", spacing: "normal", own: "#123456" });
  expect([root.dataset.theme, root.dataset.mode, root.style.getPropertyValue("--zen-primary")]).toEqual([undefined, undefined, "#123456"]);
  expect(root.style.getPropertyValue("--zen-density")).toBe("");
});
