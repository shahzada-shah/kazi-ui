/** The rules every component follows. */
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SRC = join(dirname(dirname(fileURLToPath(import.meta.url))), "src");
const source = (path) => readFileSync(join(SRC, path), "utf8");

/** Each file of code below a folder in src, as its name and what is in it. */
export const codeIn = (folder) =>
  readdirSync(join(SRC, folder), { recursive: true })
    .filter((file) => /\.tsx?$/.test(file))
    .map((file) => [file, source(`${folder}/${file}`)]);
export const free = codeIn("components/ui");

const variables = source("theme/variables.css");
const darkAt = variables.indexOf('\n[data-theme="dark"] {');
export const themes = [variables.slice(0, darkAt), variables.slice(darkAt)].map(
  (css) => new Map([...css.matchAll(/^\s*--([\w-]+):\s*([^;]+);/gm)].map(([, name, value]) => [name, value])),
);
const [light] = themes;

// Every variable a component reads is its own, from the foundation, from the look options, or from a shadcn/ui theme.
const known = new Set([...light.keys(), "popover", "primary", "destructive"]);
for (const css of [source("theme/theme.css"), source("theme/looks.css"), source("lib/look.css")])
  for (const [, name] of css.matchAll(/--([\w-]+)\s*:/g)) known.add(name);

/** Checks files. A variable may be set by any of `others`. */
export function checkCode(files, others, expect) {
  const own = new Set(
    others
      .flatMap(([, code]) => [...code.matchAll(/--([\w-]+)["']?\s*[:,] /g), ...code.matchAll(/\[--([\w-]+):/g)])
      .map(([, name]) => name),
  );
  for (const [file, code] of files) {
    for (const [, name] of code.matchAll(/var\(--([\w-]+)/g))
      expect(
        known.has(name) || own.has(name),
        `${file} reads --${name}, which nothing sets. Add it to src/theme/variables.css.`,
      );

    // A hairline drawn on the inside is a border, not a shadow.
    const lines = code.replace(/shadow-\[inset_0_0_0_1px_/g, "");
    expect(
      !/\b(?:drop-)?shadow-|boxShadow|box-shadow|drop-shadow/.test(lines),
      `${file} casts a shadow. Use a border or a surface.`,
    );
    expect(!/\bring-(?:\d|\[|offset|inset)/.test(code), `${file} draws a focus ring.`);
    expect(
      !/\b(?:bg|text|border|fill|stroke|from|via|to)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d/.test(
        code,
      ),
      `${file} uses a Tailwind palette color. Use one from the foundation.`,
    );
    expect(!/components\/(?:showcase|site|docs)\//.test(code), `${file} imports a part of the site.`);
  }
}
