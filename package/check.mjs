/**
 * Refuses a package that is unsafe, broken or too big. `npm run package` runs it
 * after each build, and a release runs it with --release, which asks for more.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { JSDOM } from "jsdom";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = dirname(HERE);
const release = process.argv.includes("--release");
const info = JSON.parse(readFileSync(join(HERE, "package.json"), "utf8"));
const problems = [];
const expect = (fine, problem) => fine || problems.push(problem);

/* What people install along with it. Adding one is a decision, so it is written down here too. */
const ALLOWED = ["@internationalized/date", "clsx", "react-aria", "react-stately", "tailwind-merge"];
/** What an app gets that uses one component, in kilobytes after gzip, with our own code it needs and without the packages above. The library can grow. What someone pays for one button must not. */
const ONE_COMPONENT = 15;
/** Whole panels, made of a form, a list and menus that would each cost this on their own. An app with one of them has most of the library's basics already. */
const PANELS = [
  "ArtifactViewer",
  "ApiKeyManager",
  "CodeReview",
  "DateTimePicker",
  "BookingPicker",
  "DataToolbar",
  "ConnectionPicker",
  "PropertyInspector",
  "Survey",
  "PaymentMethods",
  "ImportWizard",
  "ShippingCalculator",
  "TwoFactorSetup",
  "AgentSettings",
  "DraftReview",
  "EnvironmentVariables",
  "FeedbackBoard",
  "KnowledgeSources",
  "MemoryPanel",
  "PeopleDirectory",
  "ScheduledRuns",
  "ShareAccess",
  "AppShell",
  "HelpPanel",
  "PivotTable",
];
const ONE_PANEL = 22.5;
/** A whole drawing app: a canvas, thirty-one symbols, their fields and undo. */
const APPS = { SchematicEditor: 31 };
/** All components together, so that nothing large slips in unseen. Raise it when new components need it, after a look at the list this prints. */
const ALL_COMPONENTS = 545;
/** An app with one icon, and all of them, in kilobytes after gzip. Apps load the ones they use. */
const ONE_ICON = 1.8;
/** An app with one icon that moves. */
const ONE_ANIMATED = 3;
const ALL_ICONS = 130;

expect(!info.scripts, "package/package.json has scripts. A package that runs code when installed is not safe.");
expect(!info.bin, "package/package.json has a bin.");
for (const name of Object.keys(info.dependencies))
  expect(
    ALLOWED.includes(name),
    `${name} is a new dependency. Add it to ALLOWED in package/check.mjs if it is worth it.`,
  );

/* ---------- What is in it ---------- */

const [packed] = JSON.parse(
  execFileSync("npm", ["pack", "--json", "--pack-destination", HERE], { cwd: HERE, encoding: "utf8" }),
);
const tarball = join(HERE, packed.filename);
for (const { path } of packed.files) {
  expect(
    /^dist\/[\w-]+\.(js|d\.ts|css)$|^(package\.json|README\.md|CHANGELOG\.md|LICENSE)$/.test(path),
    `${path} should not be in the package.`,
  );
  const text = readFileSync(join(HERE, path), "utf8");
  expect(
    !/\/Users\/|\/home\/|localhost|BEGIN [A-Z ]*PRIVATE KEY|npm_[A-Za-z0-9]{30}|gh[pousr]_[A-Za-z0-9]{30}/.test(text),
    `${path} holds a local path, a local address or a key.`,
  );
  if (path.endsWith(".js")) {
    expect(
      !/\beval\(|new Function|\bfetch\(|XMLHttpRequest|WebSocket|sendBeacon|document\.cookie|localStorage|process\.env/.test(
        text,
      ),
      `${path} runs text as code, or reaches the network or storage.`,
    );
    expect(!/from "@\//.test(text), `${path} still has an import that only works on the site.`);
  }
}

const web = readdirSync(join(HERE, "dist")).filter((file) => file.endsWith(".js"));
const read = (file) => readFileSync(join(HERE, "dist", file), "utf8");
for (const file of web)
  if (/\buse(State|Effect|Ref|LayoutEffect|SyncExternalStore)\(/.test(read(file)))
    expect(read(file).startsWith('"use client";'), `${file} uses hooks but has no "use client".`);

const isIcon = (file) => /^icons?[-.]/.test(file);
const kilobytes = (code) => gzipSync(code).length / 1024;
const size = kilobytes(
  web
    .filter((file) => !isIcon(file))
    .map(read)
    .join("\n"),
);
expect(size <= ALL_COMPONENTS, `The components are ${size.toFixed(1)} kB together. The limit is ${ALL_COMPONENTS} kB.`);
const allIcons = kilobytes(web.filter(isIcon).map(read).join("\n"));
expect(allIcons <= ALL_ICONS, `The icons are ${allIcons.toFixed(1)} kB. The limit is ${ALL_ICONS} kB.`);
for (const file of web)
  if (!isIcon(file))
    expect(!/from "\.\/icons/.test(read(file)), `${file} loads every icon. Import from the one file it needs.`);

// What an app gets that uses one thing. Vite comes along with vitest.
const { build } = await import("vite");
async function appWith(name, file) {
  const app = "app-with-one";
  const made = await build({
    configFile: false,
    logLevel: "silent",
    plugins: [
      {
        name: app,
        resolveId: (id) => (id.endsWith(app) ? id : null),
        load: (id) =>
          id.endsWith(app) ? `export { ${name} } from ${JSON.stringify(join(HERE, "dist", file))};` : null,
      },
    ],
    build: {
      write: false,
      lib: { entry: app, formats: ["es"], fileName: "app" },
      rolldownOptions: { external: [/^react/, ...ALLOWED.map((from) => new RegExp(`^${from}(/|$)`))] },
    },
  });
  return kilobytes([made].flat()[0].output[0].code);
}
const oneIcon = await appWith("BellIcon", "icons.js");
expect(
  oneIcon <= ONE_ICON,
  `An app with one icon gets ${oneIcon.toFixed(1)} kB. The limit is ${ONE_ICON} kB, so something keeps the others in.`,
);
const oneAnimated = await appWith("AnimatedBellIcon", "icons-animated.js");
expect(
  oneAnimated <= ONE_ANIMATED,
  `An app with one icon that moves gets ${oneAnimated.toFixed(1)} kB. The limit is ${ONE_ANIMATED} kB.`,
);

/* ---------- Our own rules ---------- */

const { free, themes, checkCode } = await import("./rules.mjs");
const [light, dark] = themes;
for (const name of new Set([...light.keys(), ...dark.keys()]))
  expect(light.has(name) && dark.has(name), `--${name} has a value in only one of the two themes.`);
checkCode(free, free, expect);

/** How well a color reads on another, from 1 to 21. */
const contrast = (one, two) => {
  const [low, high] = [one, two]
    .map((hex) =>
      [1, 3, 5]
        .map((at) => parseInt(hex.slice(at, at + 2), 16) / 255)
        .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)),
    )
    .map(([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b)
    .sort((a, b) => a - b);
  return (high + 0.05) / (low + 0.05);
};
const readable = [
  ...["foreground", "muted", "subtle", "danger"].flatMap((text) => [
    [text, "background"],
    [text, "surface"],
    [text, "tile"],
  ]),
  ...["info", "success", "warning", "danger"].map((tone) => [tone, `${tone}-surface`]),
  ["primary-foreground", "primary-from"],
  ["primary-foreground", "primary-to"],
];
for (const [index, theme] of themes.entries())
  for (const [text, behind] of readable) {
    const ratio = contrast(theme.get(text), theme.get(behind));
    expect(
      ratio >= 4.5,
      `--${text} on --${behind} is hard to read in the ${index ? "dark" : "light"} theme: ${ratio.toFixed(2)} to 1, and it needs 4.5.`,
    );
  }

// The types people load stop at our own, so a strict or older TypeScript has nothing else to trip over.
const reached = new Set(["index.d.ts", "icons.d.ts", "icons-animated.d.ts", "icons-dynamic.d.ts", "icons-meta.d.ts"]);
for (const file of reached)
  for (const [, from] of read(file).matchAll(/from "([^"]+)"|import\("([^"]+)"\)/g)) {
    if (from?.startsWith("./")) reached.add(`${from.slice(2, -3)}.d.ts`);
    else expect(!from || from === "react", `The types in ${file} need ${from}. Move the props to a file of their own.`);
  }

/* ---------- Whether it works ---------- */

const { createElement } = await import("react");
const { renderToString } = await import("react-dom/server");
const library = await import(join(HERE, "dist/index.js"));
const costs = [];
for (const [name, Component] of Object.entries(library)) {
  if (!/^[A-Z]/.test(name)) continue; // look(), which is not a component.
  const html = renderToString(createElement(Component));
  costs.push([name, await appWith(name, "index.js")]);
  expect(
    html.includes("data-kazi"),
    `${name} has no data-kazi on its outer element, so the ready-made styles miss it.`,
  );
  const page = new JSDOM(html).window.document;
  for (const part of page.querySelectorAll("[class]"))
    expect(
      part.closest("[data-kazi]"),
      `${name} has a part outside of data-kazi, so the ready-made styles miss it: ${part.getAttribute("class").slice(0, 60)}`,
    );
}

costs.sort(([, a], [, b]) => b - a);
for (const [name, cost] of costs) {
  const most = APPS[name] ?? (PANELS.includes(name) ? ONE_PANEL : ONE_COMPONENT);
  expect(cost <= most, `An app with only ${name} gets ${cost.toFixed(1)} kB. The limit is ${most} kB.`);
}

console.log(
  `What one component adds to an app, in kB: ${costs.map(([name, cost]) => `${name} ${cost.toFixed(1)}`).join(", ")}.`,
);

const icons = Object.entries(await import(join(HERE, "dist/icon-set.js")));
const entry = await import(join(HERE, "dist/icons.js"));
expect(
  ["createIcon", "IconContext", "IconProvider"].every((name) => entry[name]) && icons.every(([name]) => entry[name]),
  "The entry of the icons does not have all of them.",
);
expect(icons.length > 200, `Only ${icons.length} icons are in it.`);
for (const [name, Icon] of icons) {
  expect(/^[A-Z]\w+Icon$/.test(name), `${name} is in the icons and is not one.`);
  const html = renderToString(createElement(Icon)) + renderToString(createElement(Icon, { variant: "solid" }));
  expect(
    renderToString(createElement(Icon, { variant: "duotone" })).includes("<path"),
    `${name} does not draw in duotone.`,
  );
  expect(
    html.split("<path").length > 2 && html.includes("aria-hidden") && !/NaN|undefined/.test(html),
    `${name} does not draw.`,
  );
}

const byName = await import(join(HERE, "dist/icons-dynamic.js"));
const { iconMeta } = await import(join(HERE, "dist/icons-meta.js"));
expect(
  iconMeta.length === icons.length && iconMeta.every(({ name }) => byName.isIconName(name)),
  "kazi-ui/icons/meta does not list every icon.",
);
for (const [name, Icon] of Object.entries(await import(join(HERE, "dist/icons-animated.js"))))
  expect(
    /^Animated\w+Icon$/.test(name) && renderToString(createElement(Icon)).includes("<path"),
    `${name} does not draw.`,
  );

const bin = (name, ...args) => {
  try {
    execFileSync(join(ROOT, "node_modules/.bin", name), args, { encoding: "utf8", stdio: "pipe" });
  } catch (error) {
    problems.push(`${name} found problems:\n${error.stdout}${error.stderr}`);
  }
};
bin("publint", "run", HERE, "--strict");
bin(
  "attw",
  tarball,
  "--profile",
  "esm-only",
  "--exclude-entrypoints",
  "./styles.css",
  "./tailwind.css",
  "./theme.css",
  "./variables.css",
  "./looks.css",
);

/* ---------- Only before a release ---------- */

if (release) {
  expect(!info.private, 'package/package.json still says "private": true. Take it out when you want to publish.');
  expect(
    info.license !== "UNLICENSED" && existsSync(join(HERE, "LICENSE")),
    "There is no license yet. People need one to use the code.",
  );
  expect(
    readFileSync(join(HERE, "CHANGELOG.md"), "utf8").includes(`## ${info.version}\n`),
    `CHANGELOG.md says nothing about ${info.version}.`,
  );
}

if (problems.length) {
  // A bad one must not stay.
  rmSync(tarball);
  console.error(`The package is not ready:\n\n${problems.map((problem) => `- ${problem}`).join("\n")}`);
  process.exit(1);
}
console.log(
  `${info.name} ${info.version}: ${packed.files.length} files, ${size.toFixed(1)} kB of code in all, at most ${costs[0][1].toFixed(1)} kB for one component, ${icons.length} icons of which one adds ${oneIcon.toFixed(1)} kB, nothing out of place.`,
);
