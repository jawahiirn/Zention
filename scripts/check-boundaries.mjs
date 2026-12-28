/** Fails when a module reaches into another module, or core and design depend on a module. */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(process.argv[2] ?? join(dirname(fileURLToPath(import.meta.url)), ".."));
const allowed = {
  design: [],
  core: ["@zention/design"],
  module: ["@zention/core", "@zention/design"],
};
const problems = [];
const dirs = (d) => (existsSync(join(root, d)) ? readdirSync(join(root, d), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => join(root, d, e.name)) : []);
const files = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) =>
  e.name === "node_modules" || e.name === "dist" ? [] : e.isDirectory() ? files(join(d, e.name)) : /\.(m?[jt]sx?|css)$/.test(e.name) ? [join(d, e.name)] : []);

function check(dir, kind) {
  const may = allowed[kind];
  const manifest = join(dir, "package.json");
  if (existsSync(manifest)) {
    const pkg = JSON.parse(readFileSync(manifest, "utf8"));
    for (const dep of Object.keys({ ...pkg.dependencies, ...pkg.devDependencies, ...pkg.peerDependencies }))
      if (dep.startsWith("@zention/") && !may.includes(dep)) problems.push(`${relative(root, manifest)} may not depend on ${dep}`);
  }
  for (const file of files(dir)) {
    const code = readFileSync(file, "utf8");
    for (const [, spec] of code.matchAll(/(?:from|import|import\s*\(|require\s*\(|@import)\s*["']([^"']+)["']/g)) {
      const outside = spec.startsWith(".") && !resolve(dirname(file), spec).startsWith(dir + sep);
      const pkg = spec.split("/").slice(0, 2).join("/");
      if (outside || (pkg.startsWith("@zention/") && !may.includes(pkg))) problems.push(`${relative(root, file)} may not import ${spec}`);
    }
    if (kind === "module" && file.endsWith(".css"))
      for (const [colour] of code.matchAll(/#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch)\(/gi)) problems.push(`${relative(root, file)} uses the fixed colour ${colour}; use a design token`);
  }
}

check(join(root, "packages/design"), "design");
check(join(root, "packages/core"), "core");
for (const dir of dirs("modules")) check(dir, "module");

if (problems.length) { console.error(`Module boundaries broken:\n- ${problems.join("\n- ")}`); process.exit(1); }
console.log("Module boundaries are intact.");
