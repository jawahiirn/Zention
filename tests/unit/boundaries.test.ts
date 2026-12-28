// @vitest-environment node
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, expect, test } from "vitest";

let root: string;
beforeEach(() => { root = mkdtempSync(join(tmpdir(), "zention-")); put("packages/design/a.ts", ""); put("packages/core/a.ts", ""); put("modules/a/src/x.ts", 'import "@zention/core";'); });
afterEach(() => rmSync(root, { recursive: true, force: true }));
const put = (file: string, text: string) => { mkdirSync(dirname(join(root, file)), { recursive: true }); writeFileSync(join(root, file), text); };
const check = () => spawnSync(process.execPath, ["scripts/check-boundaries.mjs", root], { encoding: "utf8" });

test("allows core and theme colours", () => {
  put("modules/a/src/y.tsx", 'import "@zention/design"; <p className="bg-primary text-muted-foreground border-border" />');
  expect(check().status).toBe(0);
});
test.each([
  ["another module", "modules/a/src/y.ts", 'import b from "@zention/module-b";'],
  ["another module, loaded later", "modules/a/src/y.ts", 'const b = import("@zention/module-b");'],
  ["another module by path", "modules/a/src/y.ts", 'export * from "../../b/src/x.ts";'],
  ["a dependency on another module", "modules/a/package.json", '{"dependencies":{"@zention/module-b":"*"}}'],
  ["core using a module", "packages/core/y.ts", 'import "@zention/module-a";'],
  ["its own copy of a shared component", "modules/a/src/y.tsx", 'import { Dialog } from "radix-ui";'],
  ["a fixed colour", "modules/a/src/y.css", "a { color: #ff0000 }"],
  ["a fixed Tailwind colour", "modules/a/src/y.tsx", '<p className="hover:bg-blue-500" />'],
  ["a custom Tailwind colour", "apps/web/src/y.tsx", '<p className="text-[#123456]" />'],
])("rejects %s", (name, file, text) => { put(file, text); const r = check(); expect(r.status).toBe(1); expect(r.stderr).toContain(name.includes("colour") ? "uses the fixed" : "may not"); });
