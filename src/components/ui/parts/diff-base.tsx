"use client";

import { Fragment, useMemo, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { lineInside } from "./button-parts";
import type { ButtonSize } from "./button-props";
import { CopyButton } from "./copy-button";
import { dress, panel } from "./dress";
import { ChevronsUpDownIcon } from "./signs";
import { changes, hunks, type Change } from "./text-diff";

export type DiffBaseProps = Omit<ComponentProps<"figure">, "children"> &
  Look & {
    /** The text as it was. */
    before?: string;
    /** The text as it is. */
    after?: string;
    /** The name of the file, over it. */
    file?: string;
    /** Old and new under each other, or side by side. Where there is no room they are always under each other. */
    view?: "unified" | "split";
    /** How many lines that did not change show around a change. The rest open with a press. */
    context?: number;
    /** Breaks long lines, in place of scrolling to their end. */
    wrap?: boolean;
    /** Leaves out the button that copies the new text. */
    hideCopy?: boolean;
    /** How large it is. */
    size?: ButtonSize;
    /** The most it is high, such as `20rem`. It scrolls after that. */
    maxHeight?: string;
    /** What it says when both are the same. */
    sameLabel?: string;
  };

/** Two lines beside each other: what was there, and what is there now. */
type Pair = { old?: Change; now?: Change };
const pairs = (lines: readonly Change[]): Pair[] => {
  const out: Pair[] = [];
  let open = 0;
  for (const change of lines) {
    if (change.kind === "same") out.push({ old: change, now: change });
    else if (change.kind === "removed") {
      out.push({ old: change });
      open++;
      continue;
    } else if (open > 0) {
      out[out.length - open].now = change;
      open--;
      continue;
    } else out.push({ now: change });
    open = 0;
  }
  return out;
};

const sizes = {
  small: "text-[0.75rem] leading-5",
  medium: "text-[0.8125rem] leading-[1.375rem]",
  large: "text-sm leading-6",
};
const fills = {
  same: "",
  added: "bg-[color-mix(in_srgb,var(--btn-green)_12%,transparent)]",
  removed: "bg-[color-mix(in_srgb,var(--btn-red)_12%,transparent)]",
};
const signs = { same: "", added: "+", removed: "−" };
const spoken = { same: "", added: "Added: ", removed: "Removed: " };

export function DiffBase({
  before = "",
  after = "",
  file,
  view = "unified",
  context = 3,
  wrap = false,
  hideCopy = false,
  size = "medium",
  maxHeight,
  sameLabel = "Nothing changed",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  text,
  tools,
  hunkEnd,
  under,
  gutter,
  ...props
}: DiffBaseProps & {
  /** Draws the words of a line. It hears the line that took its place, or that it took the place of. */
  text?: (line: Change, other?: Change) => ReactNode;
  /** Stands at the top, before the button that copies. */
  tools?: ReactNode;
  /** Stands over a group of changes. */
  hunkEnd?: (lines: readonly Change[], index: number) => ReactNode;
  /** Stands under a line. */
  under?: (line: Change) => ReactNode;
  /** Stands at the start of a line, over its sign, such as a button. */
  gutter?: (line: Change) => ReactNode;
}) {
  const looks = { accent, theme, motion, corners };
  const all = useMemo(() => changes(before, after), [before, after]);
  const parts = useMemo(() => hunks(all, Math.max(0, context)), [all, context]);
  const [opened, setOpened] = useState<readonly number[]>([]);
  const count = (kind: Change["kind"]) => all.filter((line) => line.kind === kind).length;
  const [added, removed] = [count("added"), count("removed")];
  const room = `${String(all.length).length + 1}ch`;
  const split = view === "split";

  const number = (value?: number) => (
    <td
      aria-hidden
      className="w-px ps-3 pe-1 text-end align-top text-(--btn-muted) opacity-70 tabular-nums select-none"
      style={{ minWidth: room }}
    >
      {value}
    </td>
  );
  const words = (line: Change | undefined, other: Change | undefined, className?: string) => (
    <td
      className={cn(
        "relative ps-7 pe-4 align-top",
        wrap ? "whitespace-pre-wrap wrap-anywhere" : "whitespace-pre",
        line && fills[line.kind],
        className,
      )}
    >
      {line && (
        <>
          <span
            aria-hidden
            className={cn(
              "absolute start-2.5 select-none",
              line.kind === "added" ? "text-(--btn-green)" : "text-(--btn-red)",
            )}
          >
            {signs[line.kind]}
          </span>
          {gutter?.(line)}
          {spoken[line.kind] && <span className="sr-only">{spoken[line.kind]}</span>}
          {text?.(line, other) ?? line.text}
          {line.text === "" && "​"}
        </>
      )}
    </td>
  );
  const row = (line: Change, other?: Change) => (
    <Fragment key={`${line.was ?? ""}-${line.is ?? ""}`}>
      <tr className={fills[line.kind]}>
        {number(line.was)}
        {number(line.is)}
        {words(line, other, "bg-transparent")}
      </tr>
      {wide(under?.(line), 3)}
    </Fragment>
  );
  const wide = (what: ReactNode, span: number) =>
    what && (
      <tr>
        <td colSpan={span} className="p-0">
          <div className="sticky start-0 w-[calc(100cqw-2px)]">{what}</div>
        </td>
      </tr>
    );
  /** The lines under each other, each with the one it takes the place of. */
  const single = (lines: readonly Change[]) => {
    const twins = new Map<Change, Change>();
    for (const { old, now } of pairs(lines)) if (old && now && old !== now) twins.set(old, now).set(now, old);
    return lines.map((line) => row(line, twins.get(line)));
  };
  const double = (lines: readonly Change[]) =>
    pairs(lines).map(({ old, now }, index) => (
      <Fragment key={index}>
        <tr>
          {number(old?.was)}
          {words(old, now === old ? undefined : now, cn("w-1/2", !old && "bg-(--btn-soft)"))}
          {number(now?.is)}
          {words(
            now,
            now === old ? undefined : old,
            cn("w-1/2 border-s border-(--btn-line)", !now && "bg-(--btn-soft)"),
          )}
        </tr>
        {wide((now && under?.(now)) || (old && old !== now && under?.(old)), 4)}
      </Fragment>
    ));
  const table = (draw: (lines: readonly Change[]) => ReactNode, span: number, className?: string) => (
    <table className={cn("w-full border-collapse", className)}>
      <thead className="sr-only">
        <tr>
          {span === 3 ? (
            <>
              <th scope="col">Old line</th>
              <th scope="col">New line</th>
              <th scope="col">Text</th>
            </>
          ) : (
            <>
              <th scope="col">Old line</th>
              <th scope="col">Before</th>
              <th scope="col">New line</th>
              <th scope="col">After</th>
            </>
          )}
        </tr>
      </thead>
      {parts.hunks.map((hunk, index) => (
        <tbody key={index}>
          {hunk.skipped.length > 0 &&
            (opened.includes(index) ? (
              draw(hunk.skipped)
            ) : (
              <Skipped count={hunk.skipped.length} span={span} onOpen={() => setOpened([...opened, index])} />
            ))}
          {wide(hunkEnd?.(hunk.lines, index), span)}
          {draw(hunk.lines)}
        </tbody>
      ))}
      {parts.rest.length > 0 && (
        <tbody>
          {opened.includes(-1) ? (
            draw(parts.rest)
          ) : (
            <Skipped count={parts.rest.length} span={span} onOpen={() => setOpened([...opened, -1])} />
          )}
        </tbody>
      )}
    </table>
  );
  return (
    <figure
      {...props}
      {...dress(
        { ...looks, className, style },
        panel,
        "@container relative m-0 flex w-full min-w-0 flex-col overflow-clip text-start [--fill:var(--btn-well)]",
      )}
    >
      <figcaption className="flex min-h-10 items-center gap-3 border-b border-(--btn-line) ps-4 pe-1.5 text-[0.8125rem]">
        <span className="min-w-0 flex-1 truncate font-mono text-[0.75rem]">{file ?? "Changes"}</span>
        <span className="shrink-0 font-mono text-[0.75rem] tabular-nums">
          <span aria-hidden>
            <span className="text-(--btn-green)">+{added}</span> <span className="text-(--btn-red)">−{removed}</span>
          </span>
          <span className="sr-only">
            {added} added, {removed} removed
          </span>
        </span>
        {tools}
        {!hideCopy && <CopyButton {...looks} value={after} label="Copy the new text" />}
      </figcaption>
      {added + removed === 0 ? (
        <p className="px-4 py-6 text-center text-sm text-(--btn-muted)">{sameLabel}</p>
      ) : (
        <div
          role="region"
          aria-label={file ? `Changes in ${file}` : "Changes"}
          tabIndex={0}
          className={cn(
            "min-h-0 overflow-auto overscroll-x-contain py-2 font-mono tracking-normal [contain:inline-size] [scrollbar-width:thin] [tab-size:2]",
            sizes[size],
            lineInside,
          )}
          style={{ maxHeight }}
        >
          {split && table(double, 4, "hidden @lg:table")}
          {table(single, 3, cn(split && "@lg:hidden"))}
        </div>
      )}
    </figure>
  );
}

const Skipped = ({ count, span, onOpen }: { count: number; span: number; onOpen: () => void }) => (
  <tr>
    <td colSpan={span} className="p-0">
      <button
        type="button"
        onClick={onOpen}
        className={cn(
          "sticky start-0 flex w-[calc(100cqw-2px)] cursor-pointer items-center gap-2 bg-(--btn-soft) px-3 py-1 text-start font-sans text-[0.75rem] text-(--btn-muted) transition-colors duration-150 hover:text-(--btn-text)",
          lineInside,
        )}
      >
        <ChevronsUpDownIcon size="0.875rem" />
        Show {count} lines that did not change
      </button>
    </td>
  </tr>
);
