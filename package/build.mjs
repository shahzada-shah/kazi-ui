/**
 * Builds the npm package from the same files the site shows.
 *
 *   npm run package
 *
 * Every component in src/components/ui goes in, with the files it imports. The icons
 * are an entry of their own, so nobody loads them along with the components. The
 * output is plain, readable JavaScript: one file for each source file, not minified.
 */
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { compile } from "@tailwindcss/node";
import { Scanner } from "@tailwindcss/oxide";
import { transform } from "lightningcss";
import ts from "typescript";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = dirname(HERE);
const SRC = join(ROOT, "src");
const UI = join(SRC, "components/ui");
const DIST = join(HERE, "dist");
const STAGE = join(HERE, ".stage");

for (const folder of [DIST, STAGE]) rmSync(folder, { recursive: true, force: true });
mkdirSync(STAGE, { recursive: true });

/* ---------- Collect ---------- */

const IMPORT = /((?:from|import)\s+)"(@\/[^"]+|\.{1,2}\/[^"]+)"/g;
const components = readdirSync(UI)
  .filter((file) => file.endsWith(".tsx"))
  .sort();
const taken = new Map();

/** Copies a file and what it imports into one flat folder, and points the imports at it. */
function collect(path) {
  const name = basename(path);
  if (taken.has(name)) {
    if (taken.get(name) !== path)
      throw new Error(`Two files are called ${name}. Rename one: they share a folder in the package.`);
    return;
  }
  taken.set(name, path);
  const code = readFileSync(path, "utf8")
    // The stylesheets bring the CSS, since many tools cannot import it from a package.
    .replace(/^import "[^"]+\.css";\n/gm, "")
    .replace(IMPORT, (_, start, from) => {
      const base = from.startsWith("@/") ? join(SRC, from.slice(2)) : resolve(dirname(path), from);
      const file = [`${base}.ts`, `${base}.tsx`].find(existsSync);
      if (!file) throw new Error(`${relative(ROOT, path)} imports ${from}, which is not there.`);
      collect(file);
      return `${start}"./${basename(file).replace(/\.tsx?$/, "")}.js"`;
    });
  writeFileSync(join(STAGE, name), code);
}
for (const file of components) collect(join(UI, file));
/** Entries beside the components. Each is one file people import from. */
const ICONS = ["icons/icons.ts", "icons/icons-animated.tsx", "icons/icons-dynamic.tsx", "icons/icons-meta.ts"];
for (const file of ICONS) collect(join(UI, file));

/** Functions people call themselves. Every other export that starts with a small letter is ours. */
const CALLED = "toast|closeToast";
const exportsOf = (path) =>
  readFileSync(path, "utf8")
    .match(new RegExp(`^export (?:function|const) (?:[A-Z]\\w*|(?:${CALLED})\\b)|^export type (?!\\{)[A-Z]\\w*`, "gm"))
    .map((line) => line.split(" "));

/** Names each export, so nothing internal becomes something people rely on. */
function index(files, extra = "") {
  return (
    files
      .map(({ path, from }) => {
        const found = exportsOf(path);
        const values = found.filter(([, kind]) => kind !== "type").map(([, , name]) => name);
        const types = found.filter(([, kind]) => kind === "type").map(([, , name]) => name);
        // Types a component passes on, such as `export type { OrbState }`.
        const passed = [...readFileSync(path, "utf8").matchAll(/^export type \{([^}]+)\}/gm)].flatMap(([, names]) =>
          names
            .split(",")
            .map((name) => name.trim().split(" as ").pop())
            .filter(Boolean),
        );
        return `export { ${[...values, ...[...types, ...passed].map((name) => `type ${name}`)].join(", ")} } from "${from}";`;
      })
      .join("\n") + `\n${extra}`
  );
}
writeFileSync(
  join(STAGE, "index.ts"),
  index(
    components.map((file) => ({ path: join(UI, file), from: `./${file.replace(".tsx", ".js")}` })),
    'export { look, type Look, type LookName } from "./look.js";\n',
  ),
);

/* ---------- JavaScript and types ---------- */

function emit(files, outDir, rootDir) {
  const program = ts.createProgram(files, {
    target: ts.ScriptTarget.ES2020,
    lib: ["lib.dom.d.ts", "lib.dom.iterable.d.ts", "lib.es2022.d.ts"],
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    jsx: ts.JsxEmit.ReactJSX,
    strict: true,
    declaration: true,
    skipLibCheck: true,
    types: [],
    outDir,
    rootDir,
  });
  const problems = [...ts.getPreEmitDiagnostics(program), ...program.emit().diagnostics];
  if (problems.length) {
    console.error(
      ts.formatDiagnostics(problems, {
        getCanonicalFileName: (f) => f,
        getCurrentDirectory: () => ROOT,
        getNewLine: () => "\n",
      }),
    );
    process.exit(1);
  }
}
emit([join(STAGE, "index.ts"), ...ICONS.map((file) => join(STAGE, basename(file)))], DIST, STAGE);

/* ---------- Styles ---------- */

const look = readFileSync(join(SRC, "lib/look.css"), "utf8");

// The foundation, the same files the site is drawn with.
for (const file of ["variables.css", "theme.css", "looks.css"]) copyFileSync(join(SRC, "theme", file), join(DIST, file));

// For projects with Tailwind: it finds the classes in the package and makes only those.
writeFileSync(
  join(DIST, "tailwind.css"),
  `/* Kazi UI, for projects with Tailwind CSS 4. Import it after tailwindcss. */\n@source "./*.js";\n\n${look}`,
);

// For everyone else: the classes ready made, and kept to Kazi UI components.
const compiler = await compile('@import "tailwindcss/theme.css";\n@import "tailwindcss/utilities.css" source(none);', {
  base: ROOT,
  onDependency() {},
});
const classes = new Scanner({
  sources: [
    { base: DIST, pattern: "*.js", negated: false },
    { base: DIST, pattern: "icon*.js", negated: true },
  ],
}).scan();
const targets = { chrome: 111 << 16, safari: (16 << 16) | (4 << 8), firefox: 128 << 16 };
const inside = {
  type: "pseudo-class",
  kind: "where",
  selectors: [
    [{ type: "attribute", name: "data-kazi" }],
    [{ type: "attribute", name: "data-kazi" }, { type: "combinator", value: "descendant" }, { type: "universal" }],
  ],
};
const flat = transform({ filename: "utilities.css", code: Buffer.from(compiler.build(classes)), targets }).code;
const scoped = transform({
  filename: "utilities.css",
  code: flat,
  targets,
  visitor: {
    Selector(selector) {
      const root = selector.some(
        (part) => part.type === "pseudo-class" && (part.kind === "root" || part.kind === "host"),
      );
      if (root) return [{ type: "attribute", name: "data-kazi" }];
      const at = selector.findIndex((part) => part.type === "pseudo-element");
      return at < 0 ? [...selector, inside] : [...selector.slice(0, at), inside, ...selector.slice(at)];
    },
  },
}).code.toString();
// What Tailwind's own reset does, for the elements components use. It weighs nothing, so every class wins.
const own = ":where([data-kazi], [data-kazi] *)";
const reset = `${own}, ${own}::before, ${own}::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  border: 0 solid;
}
${own}:where(button, input, textarea) {
  border-radius: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  letter-spacing: inherit;
}
${own}:where(h1, h2, h3, h4, h5, h6) {
  font: inherit;
}
${own}:where(a) {
  color: inherit;
  text-decoration: inherit;
}
${own}:where(ol, ul, menu) {
  list-style: none;
}
${own}:where(table) {
  border-color: inherit;
  border-collapse: collapse;
  text-indent: 0;
}
${own}:where(b, strong) {
  font-weight: bolder;
}
${own}:where(img, video) {
  display: block;
  max-width: 100%;
  height: auto;
  vertical-align: middle;
}
${own}:where(button) {
  cursor: pointer;
}
${own}:where(svg) {
  display: block;
  vertical-align: middle;
}
${own}::placeholder {
  opacity: 1;
}
`;
writeFileSync(
  join(DIST, "styles.css"),
  `/* Kazi UI, for projects without Tailwind CSS. The classes apply inside Kazi UI components only. */\n${reset}\n${look}\n${scoped}`,
);

rmSync(STAGE, { recursive: true });
console.log(`Built ${components.length} component${components.length === 1 ? "" : "s"}.`);
