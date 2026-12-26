/**
 * Refuses a package that is unsafe, broken or too big. `npm run package` runs it
 * after each build, and a release runs it with --release, which asks for more.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = dirname(HERE);
const release = process.argv.includes("--release");
const info = JSON.parse(readFileSync(join(HERE, "package.json"), "utf8"));
const problems = [];
const expect = (fine, problem) => fine || problems.push(problem);

/* What people install along with it. Adding one is a decision, so it is written down here too. */
const ALLOWED = ["@internationalized/date", "clsx", "react-aria", "react-stately", "tailwind-merge"];
/** The code in kilobytes after gzip. */
const LIMIT = 55;

expect(!info.scripts, "package/package.json has scripts. A package that runs code when installed is not safe.");
expect(!info.bin, "package/package.json has a bin.");
for (const name of Object.keys(info.dependencies)) expect(ALLOWED.includes(name), `${name} is a new dependency. Add it to ALLOWED in package/check.mjs if it is worth it.`);

/* ---------- What is in it ---------- */

const [packed] = JSON.parse(execFileSync("npm", ["pack", "--json", "--pack-destination", HERE], { cwd: HERE, encoding: "utf8" }));
const tarball = join(HERE, packed.filename);
for (const { path } of packed.files) {
  expect(/^dist\/[\w-]+\.(js|d\.ts|css)$|^(package\.json|README\.md|CHANGELOG\.md|LICENSE)$/.test(path), `${path} should not be in the package.`);
  const text = readFileSync(join(HERE, path), "utf8");
  expect(!/\/Users\/|\/home\/|localhost|BEGIN [A-Z ]*PRIVATE KEY|npm_[A-Za-z0-9]{30}|gh[pousr]_[A-Za-z0-9]{30}/.test(text), `${path} holds a local path, a local address or a key.`);
  if (path.endsWith(".js")) {
    expect(!/\beval\(|new Function|\bfetch\(|XMLHttpRequest|WebSocket|sendBeacon|document\.cookie|localStorage|process\.env/.test(text), `${path} runs text as code, or reaches the network or storage.`);
    expect(!/from "@\//.test(text), `${path} still has an import that only works on the site.`);
  }
}

const web = readdirSync(join(HERE, "dist")).filter((file) => file.endsWith(".js"));
const read = (file) => readFileSync(join(HERE, "dist", file), "utf8");
for (const file of web) if (/\buse(State|Effect|Ref|LayoutEffect|SyncExternalStore)\(/.test(read(file))) expect(read(file).startsWith('"use client";'), `${file} uses hooks but has no "use client".`);

const size = gzipSync(web.map(read).join("\n")).length / 1024;
expect(size <= LIMIT, `The code is ${size.toFixed(1)} kB. The limit is ${LIMIT} kB.`);

/* ---------- Our own rules ---------- */

const { free, themes, checkCode } = await import("./rules.mjs");
const [light, dark] = themes;
for (const name of new Set([...light.keys(), ...dark.keys()])) expect(light.has(name) && dark.has(name), `--${name} has a value in only one of the two themes.`);
checkCode(free, free, expect);

/** How well a color reads on another, from 1 to 21. */
const contrast = (one, two) => {
  const [low, high] = [one, two]
    .map((hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)))
    .map(([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b)
    .sort((a, b) => a - b);
  return (high + 0.05) / (low + 0.05);
};
const readable = [
  ...["foreground", "muted", "subtle", "danger"].flatMap((text) => [[text, "background"], [text, "surface"], [text, "tile"]]),
  ...["info", "success", "warning", "danger"].map((tone) => [tone, `${tone}-surface`]),
  ["primary-foreground", "primary-from"],
  ["primary-foreground", "primary-to"],
];
for (const [index, theme] of themes.entries())
  for (const [text, behind] of readable) {
    const ratio = contrast(theme.get(text), theme.get(behind));
    expect(ratio >= 4.5, `--${text} on --${behind} is hard to read in the ${index ? "dark" : "light"} theme: ${ratio.toFixed(2)} to 1, and it needs 4.5.`);
  }

// The types people load stop at our own, so a strict or older TypeScript has nothing else to trip over.
const reached = new Set(["index.d.ts"]);
for (const file of reached)
  for (const [, from] of read(file).matchAll(/from "([^"]+)"|import\("([^"]+)"\)/g)) {
    if (from?.startsWith("./")) reached.add(`${from.slice(2, -3)}.d.ts`);
    else expect(!from || from === "react", `The types in ${file} need ${from}. Move the props to a file of their own.`);
  }

/* ---------- Whether it works ---------- */

const { createElement } = await import("react");
const { renderToString } = await import("react-dom/server");
const library = await import(join(HERE, "dist/index.js"));
for (const [name, Component] of Object.entries(library)) {
  if (!/^[A-Z]/.test(name)) continue; // look(), which is not a component.
  const html = renderToString(createElement(Component));
  expect(html.includes("data-kazi"), `${name} has no data-kazi on its outer element, so the ready-made styles miss it.`);
}

const bin = (name, ...args) => {
  try {
    execFileSync(join(ROOT, "node_modules/.bin", name), args, { encoding: "utf8", stdio: "pipe" });
  } catch (error) {
    problems.push(`${name} found problems:\n${error.stdout}${error.stderr}`);
  }
};
bin("publint", "run", HERE, "--strict");
bin("attw", tarball, "--profile", "esm-only", "--exclude-entrypoints", "./styles.css", "./tailwind.css", "./theme.css", "./variables.css");

/* ---------- Only before a release ---------- */

if (release) {
  expect(!info.private, 'package/package.json still says "private": true. Take it out when you want to publish.');
  expect(info.license !== "UNLICENSED" && existsSync(join(HERE, "LICENSE")), "There is no license yet. People need one to use the code.");
  expect(readFileSync(join(HERE, "CHANGELOG.md"), "utf8").includes(`## ${info.version}\n`), `CHANGELOG.md says nothing about ${info.version}.`);
}

if (problems.length) {
  // A bad one must not stay.
  rmSync(tarball);
  console.error(`The package is not ready:\n\n${problems.map((problem) => `- ${problem}`).join("\n")}`);
  process.exit(1);
}
console.log(`${info.name} ${info.version}: ${packed.files.length} files, ${size.toFixed(1)} kB of code, nothing out of place.`);
