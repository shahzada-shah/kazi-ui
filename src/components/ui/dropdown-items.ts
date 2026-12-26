import type { ReactNode } from "react";

/*
 * What is in a dropdown, and how it is searched. Nothing here draws anything.
 */

export type DropdownMode = "single" | "multiple" | "actions";

export type DropdownItem = {
  label: string;
  /** What you get when it is picked. Left out, it is the label. */
  value?: string;
  /** A second line, for a choice that needs explaining. */
  description?: string;
  /** Shown before the label: an icon, a photo or a dot. */
  icon?: ReactNode;
  /** A few letters at the end, such as a shortcut, a count or a price. */
  detail?: string;
  /** Other words people may search for. */
  keywords?: string[];
  /** Cannot be picked. Give the reason as text and it is shown under the label. */
  disabled?: boolean | string;
  /** For an action that removes something. */
  danger?: boolean;
  /** Asks this in its place first, and acts on the second press. */
  confirm?: string;
  /** In a menu of actions, turns it into a setting that is on or off. The menu stays open. */
  checked?: boolean;
  /** Makes it a link. */
  href?: string;
  /** Runs when it is picked. */
  onSelect?: () => void;
};

export type DropdownGroup = {
  heading?: string;
  /** Only one of its settings is on at a time, as for a sort order. */
  single?: boolean;
  items: readonly (string | DropdownItem)[];
};

/** Plain words, items, or groups of them. Groups have a line or a heading between them. */
export type DropdownItems = readonly (string | DropdownItem | DropdownGroup)[];

/** An item ready to draw. */
export type Row = {
  /** Unique in the whole dropdown. */
  key: string;
  value: string;
  item: DropdownItem;
  single: boolean;
  /** Shown quietly in front of the label. */
  lead?: string;
  /** Which letters of the label matched. */
  match?: [number, number];
  /** Adds what was typed, as a new option. */
  create?: boolean;
};

export type Section = { heading?: string; rows: Row[] };

const isGroup = (entry: DropdownItem | DropdownGroup): entry is DropdownGroup => !("label" in entry);

export function readSections(items: DropdownItems, path = ""): Section[] {
  const sections: Section[] = [];
  let loose: Section | null = null;
  const toRow = (entry: string | DropdownItem, single = false): Row => {
    const item = typeof entry === "string" ? { label: entry } : entry;
    const value = item.value ?? item.label;
    return { key: `${path}/${value}`, value, item, single };
  };
  for (const entry of items) {
    if (typeof entry !== "string" && isGroup(entry)) {
      loose = null;
      sections.push({ heading: entry.heading, rows: entry.items.map((item) => toRow(item, entry.single)) });
    } else {
      if (!loose) sections.push((loose = { rows: [] }));
      loose.rows.push(toRow(entry));
    }
  }
  return sections.filter(({ rows }) => rows.length > 0);
}

/** Lower case and without accents, letter by letter, so places in it are places in the text. */
const fold = (text: string) =>
  Array.from(text, (letter) => {
    const plain = letter.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
    return plain.length === letter.length ? plain : letter;
  }).join("");

const isLetter = (letter: string | undefined) => letter !== undefined && /[\p{L}\p{N}]/u.test(letter);

/** How well an item fits what was typed, where 0 is best, or null when it does not. */
function rate({ item, lead }: Row, query: string): { rank: number; match?: [number, number] } | null {
  const label = fold(item.label);
  const first = label.indexOf(query);
  // The start of a word beats the middle of one that comes before it.
  let at = first;
  while (at > 0 && isLetter(label[at - 1])) at = label.indexOf(query, at + 1);
  if (at >= 0) return { rank: at === 0 ? 0 : 1, match: [at, at + query.length] };
  if (first >= 0) return { rank: 2, match: [first, first + query.length] };
  const everything = fold([item.label, item.description, lead, ...(item.keywords ?? [])].filter(Boolean).join(" "));
  return query.split(/\s+/).every((word) => everything.includes(word)) ? { rank: 3 } : null;
}

/** Keeps what fits, with the best first in each group. `spread` can bring in more rows to look through. */
export function searchSections(sections: Section[], typed: string, spread = (rows: Row[]) => rows): Section[] {
  const query = fold(typed.trim());
  if (!query) return sections;
  return sections
    .map(({ heading, rows }) => ({
      heading,
      rows: spread(rows)
        .flatMap((row) => {
          const rated = rate(row, query);
          return rated ? [{ row: { ...row, match: rated.match }, rank: rated.rank }] : [];
        })
        .sort((a, b) => a.rank - b.rank)
        .map(({ row }) => row),
    }))
    .filter(({ rows }) => rows.length > 0);
}

export const isSame = (a: string, b: string) => fold(a.trim()) === fold(b.trim());
export const startsWith = (label: string, typed: string) => fold(label).startsWith(fold(typed));

/** Items that can be stopped at. One that is off is passed by, unless it says why. */
export const isReachable = ({ item }: Row) => item.disabled !== true;
