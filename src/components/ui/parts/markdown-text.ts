/* Reads Markdown. What it gives back is plain data, never HTML, so nothing in a text can run. */

export type Inline =
  | { kind: "text"; text: string }
  | { kind: "code"; text: string }
  | { kind: "break" }
  | { kind: "strong" | "em" | "strike"; inside: readonly Inline[] }
  | { kind: "link"; href: string; inside: readonly Inline[] }
  | { kind: "image"; src: string; alt: string };

export type Block =
  | { kind: "heading"; level: 1 | 2 | 3 | 4; text: readonly Inline[]; plain: string }
  | { kind: "paragraph"; text: readonly Inline[] }
  | { kind: "list"; ordered: boolean; start: number; items: readonly { blocks: readonly Block[]; done?: boolean }[] }
  | { kind: "quote"; blocks: readonly Block[]; raw: string }
  | { kind: "code"; code: string; language?: string; /** The end of it has not come yet. */ open?: boolean }
  | {
      kind: "table";
      head: readonly (readonly Inline[])[];
      rows: readonly (readonly (readonly Inline[])[])[];
      align: readonly ("start" | "center" | "end" | undefined)[];
    }
  | { kind: "rule" };

/** An address that is safe to follow. Anything that could run a script is not. */
export function safeAddress(address: string) {
  const clean = address.trim().replace(/[\u0000-\u0020]/g, "");
  const scheme = /^([a-z][a-z\d+.-]*):/i.exec(clean)?.[1].toLowerCase();
  return !scheme || ["http", "https", "mailto", "tel"].includes(scheme) ? address.trim() : null;
}

const marks: [RegExp, "strong" | "em" | "strike"][] = [
  [/^\*\*(?=\S)([\s\S]*?\S)\*\*(?!\*)/, "strong"],
  [/^__(?=\S)([\s\S]*?\S)__(?![_\p{L}\p{N}])/u, "strong"],
  [/^~~(?=\S)([\s\S]*?\S)~~/, "strike"],
  [/^\*(?=[^\s*])((?:\*\*[\s\S]*?\*\*|[^*])*?[^\s*]|[^\s*])\*(?!\*)/, "em"],
  [/^_(?=[^\s_])([^_]*[^\s_])_(?![\p{L}\p{N}])/u, "em"],
];

/** The words of a line, with what is bold, a link, and so on. */
export function readInline(text: string): Inline[] {
  const found: Inline[] = [];
  let plain = "";
  const flush = () => {
    if (plain) found.push({ kind: "text", text: plain });
    plain = "";
  };
  const add = (inline: Inline, length: number) => {
    flush();
    found.push(inline);
    at += length;
  };
  let at = 0;
  walk: while (at < text.length) {
    const rest = text.slice(at);
    const before = text[at - 1] ?? " ";
    if (rest[0] === "\\" && /[!-/:-@[-`{-~]/.test(rest[1] ?? "")) {
      plain += rest[1];
      at += 2;
      continue;
    }
    if (rest[0] === "`") {
      const ticks = /^`+/.exec(rest)![0];
      const end = rest.indexOf(ticks, ticks.length);
      if (end > 0) {
        add(
          {
            kind: "code",
            text: rest
              .slice(ticks.length, end)
              .replace(/\n/g, " ")
              .replace(/^ (.+) $/, "$1"),
          },
          end + ticks.length,
        );
        continue;
      }
      plain += ticks;
      at += ticks.length;
      continue;
    }
    if (rest[0] === "\n") {
      if (/ {2}$|\\$/.test(plain)) {
        plain = plain.replace(/( {2,}|\\)$/, "");
        add({ kind: "break" }, 1);
      } else {
        plain += " ";
        at++;
      }
      continue;
    }
    const link =
      /^(!?)\[((?:[^\]\\[]|\\.|\[[^\]]*\])*)\]\(\s*<?([^\s<>()]*(?:\([^\s()]*\)[^\s<>()]*)*)>?(?:\s+["'][^"']*["'])?\s*\)/.exec(
        rest,
      );
    if (link) {
      const [all, picture, words, address] = link;
      const href = safeAddress(address);
      if (picture && href) add({ kind: "image", src: href, alt: words }, all.length);
      else if (href) add({ kind: "link", href, inside: readInline(words) }, all.length);
      else {
        plain += words;
        at += all.length;
      }
      continue;
    }
    const bare =
      /^(?:<(https?:\/\/[^\s<>]+|[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+)>|(https?:\/\/[^\s<>]*[^\s<>.,;:!?'")\]]))/.exec(rest);
    if (bare && (bare[1] || !/[\p{L}\p{N}]/u.test(before))) {
      const address = bare[1] ?? bare[2];
      add(
        {
          kind: "link",
          href: address.includes("://") ? address : `mailto:${address}`,
          inside: [{ kind: "text", text: address }],
        },
        bare[0].length,
      );
      continue;
    }
    if (rest[0] !== "_" || !/[\p{L}\p{N}]/u.test(before))
      for (const [mark, kind] of marks) {
        const hit = mark.exec(rest);
        if (!hit) continue;
        add({ kind, inside: readInline(hit[1]) }, hit[0].length);
        continue walk;
      }
    plain += rest[0];
    at++;
  }
  flush();
  return found;
}

/** Only the words. */
export const plainText = (inlines: readonly Inline[]): string =>
  inlines
    .map((each) =>
      "text" in each ? each.text : "inside" in each ? plainText(each.inside) : each.kind === "image" ? each.alt : " ",
    )
    .join("");

const RULE = /^ {0,3}([-*_])(?:\s*\1){2,}\s*$/;
const FENCE = /^( {0,3})(`{3,}|~{3,})\s*([^\s`]*)[^`]*$/;
const ITEM = /^( {0,3})([-*+]|(\d{1,9})[.)])(?:( +)(.*)|\s*)$/;
const TABLE = /^ {0,3}\|?\s*:?-+:?\s*(?:\|\s*:?-+:?\s*)*\|?\s*$/;
const cells = (line: string) =>
  line
    .trim()
    .replace(/^\|/, "")
    .replace(/(?<!\\)\|$/, "")
    .split(/(?<!\\)\|/)
    .map((cell) => cell.trim().replace(/\\\|/g, "|"));
const starts = (line: string) =>
  /^ {0,3}(#{1,6}\s|>)/.test(line) || RULE.test(line) || FENCE.test(line) || ITEM.test(line);

/** The parts of a text, one under the other. */
export function readBlocks(text: string): Block[] {
  const lines = text.replace(/\r\n?/g, "\n").replace(/\t/g, "    ").split("\n");
  const blocks: Block[] = [];
  let at = 0;
  while (at < lines.length) {
    const line = lines[at];
    if (!line.trim()) {
      at++;
      continue;
    }
    const fence = FENCE.exec(line);
    if (fence) {
      const [, indent, ticks, language] = fence;
      const code: string[] = [];
      at++;
      const end = new RegExp(`^ {0,3}${ticks[0]}{${ticks.length},}\\s*$`);
      while (at < lines.length && !end.test(lines[at]))
        code.push(lines[at++].replace(new RegExp(`^ {0,${indent.length}}`), ""));
      const open = at >= lines.length;
      at++;
      blocks.push({ kind: "code", code: code.join("\n"), ...(language && { language }), ...(open && { open }) });
      continue;
    }
    const heading = /^ {0,3}(#{1,6})\s+(.*?)\s*#*\s*$/.exec(line);
    if (heading) {
      const inline = readInline(heading[2]);
      blocks.push({
        kind: "heading",
        level: Math.min(4, heading[1].length) as 1 | 2 | 3 | 4,
        text: inline,
        plain: plainText(inline),
      });
      at++;
      continue;
    }
    if (RULE.test(line)) {
      blocks.push({ kind: "rule" });
      at++;
      continue;
    }
    if (/^ {0,3}>/.test(line)) {
      const inside: string[] = [];
      while (at < lines.length && lines[at].trim() && (/^ {0,3}>/.test(lines[at]) || !starts(lines[at])))
        inside.push(lines[at++].replace(/^ {0,3}> ?/, ""));
      blocks.push({ kind: "quote", raw: inside.join("\n"), blocks: readBlocks(inside.join("\n")) });
      continue;
    }
    const first = ITEM.exec(line);
    if (first) {
      const ordered = first[3] !== undefined;
      const items: { blocks: Block[]; done?: boolean }[] = [];
      while (at < lines.length) {
        const item = ITEM.exec(lines[at]);
        if (!item || (item[3] !== undefined) !== ordered || RULE.test(lines[at])) break;
        const room = item[1].length + item[2].length + Math.min(item[4]?.length ?? 1, 4);
        const inside = [item[5] ?? ""];
        at++;
        while (at < lines.length) {
          const next = lines[at];
          const deep = next.length - next.trimStart().length;
          if (!next.trim()) {
            // An empty line only stays in it when more of it follows.
            const after = lines.slice(at).find((each) => each.trim());
            if (after === undefined || after.length - after.trimStart().length < room) break;
            inside.push("");
          } else if (deep >= room) inside.push(next.slice(room));
          else if (starts(next) || !inside.at(-1)?.trim()) break;
          else inside.push(next.trimStart());
          at++;
        }
        const task = /^\[([ xX])\]\s+/.exec(inside[0]);
        if (task) inside[0] = inside[0].slice(task[0].length);
        items.push({ blocks: readBlocks(inside.join("\n")), ...(task && { done: task[1] !== " " }) });
        const next = lines.slice(at).findIndex((each) => each.trim());
        if (next > 0 && ITEM.test(lines[at + next]) && !RULE.test(lines[at + next])) at += next;
      }
      blocks.push({ kind: "list", ordered, start: Number(first[3] ?? 1), items });
      continue;
    }
    if (line.includes("|") && TABLE.test(lines[at + 1] ?? "") && cells(line).length === cells(lines[at + 1]).length) {
      const align = cells(lines[at + 1]).map((cell) =>
        /^:-+:$/.test(cell) ? "center" : /-:$/.test(cell) ? "end" : /^:-/.test(cell) ? "start" : undefined,
      );
      const head = cells(line).map(readInline);
      const rows: Inline[][][] = [];
      at += 2;
      while (at < lines.length && lines[at].trim() && lines[at].includes("|")) {
        const row = cells(lines[at++]);
        rows.push(head.map((_, index) => readInline(row[index] ?? "")));
      }
      blocks.push({ kind: "table", head, rows, align });
      continue;
    }
    const words = [line];
    at++;
    while (at < lines.length && lines[at].trim() && !starts(lines[at])) words.push(lines[at++]);
    blocks.push({
      kind: "paragraph",
      text: readInline(
        words
          .map((each) => each.trimStart())
          .join("\n")
          .trimEnd(),
      ),
    });
  }
  return blocks;
}
