/** Fails when a module reaches into another module, core and design depend on a module, or a fixed colour skips the theme. */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(process.argv[2] ?? join(dirname(fileURLToPath(import.meta.url)), ".."));
const allowed = {
  design: ["@zention/design"], // shadcn components import each other by this name
  core: ["@zention/design"],
  module: ["@zention/core", "@zention/design"],
  app: null, // the shell may use anything
};
const COLOUR_CSS = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab)\(/gi;
const COLOUR_CLASS = /\b(?:bg|text|border(?:-[trblxyse])?|ring|outline|fill|stroke|from|via|to|shadow|divide|decoration|caret|accent|placeholder)-(?:(?:white|black)\b|(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d+|\[(?:#|rgb|hsl|oklch|oklab)[^\]]*\])|["'`]#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})["'`]/gi;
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
      if (may && dep.startsWith("@zention/") && !may.includes(dep)) problems.push(`${relative(root, manifest)} may not depend on ${dep}`);
  }
  for (const file of files(dir)) {
    const code = readFileSync(file, "utf8");
    for (const [, spec] of code.matchAll(/(?:from|import|import\s*\(|require\s*\(|@import)\s*["']([^"']+)["']/g)) {
      const outside = spec.startsWith(".") && !resolve(dirname(file), spec).startsWith(dir + sep);
      const pkg = spec.split("/").slice(0, 2).join("/");
      if (kind === "module" && /^(@radix-ui\/|radix-ui$)/.test(spec)) problems.push(`${relative(root, file)} may not import ${spec}; add the component to @zention/design`);
      if (!may) continue;
      if (outside || (pkg.startsWith("@zention/") && !may.includes(pkg))) problems.push(`${relative(root, file)} may not import ${spec}`);
    }
    if (kind !== "design")
      for (const [colour] of code.matchAll(file.endsWith(".css") ? COLOUR_CSS : COLOUR_CLASS)) problems.push(`${relative(root, file)} uses the fixed colour ${colour}; use a design token`);
  }
}

check(join(root, "packages/design"), "design");
check(join(root, "packages/core"), "core");
for (const dir of dirs("modules")) check(dir, "module");
for (const dir of dirs("apps")) if (existsSync(join(dir, "src"))) check(join(dir, "src"), "app");

if (problems.length) { console.error(`Module boundaries broken:\n- ${problems.join("\n- ")}`); process.exit(1); }
console.log("Module boundaries are intact.");
