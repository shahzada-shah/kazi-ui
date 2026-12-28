"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { rove } from "@/lib/rove";
import { hue, fact, lineInside } from "./button-parts";
import { dress } from "./dress";

export type Commit = {
  /** Its hash. The first seven letters show. */
  id: string;
  /** What it changed. */
  title: string;
  /** The hashes it stands on. The first is its own branch, and the others were merged in. */
  parents?: readonly string[];
  author?: string;
  /** When, in your own words. */
  time?: string;
  /** The branches and tags that point at it. */
  refs?: readonly string[];
};
export type CommitsBaseProps = Omit<ComponentProps<"div">, "children" | "onSelect"> &
  Look & {
    /** The commits, newest first. */
    commits?: readonly Commit[];
    /** What it is, for screen readers. */
    label?: string;
    /** The one that is picked, when you keep it yourself. */
    selected?: string | null;
    /** Runs with the one someone pressed. */
    onSelect?: (id: string) => void;
    /** What it says without commits. */
    empty?: ReactNode;
  };

const NONE: readonly Commit[] = [];
const ROW = 40;
const LANE = 14;

/** Gives each commit a lane, and each row the lines that run through it. */
export function commitLanes(commits: readonly Commit[]) {
  // Which commit each lane waits for.
  let lanes: (string | null)[] = [];
  const known = new Set(commits.map(({ id }) => id));
  const rows = commits.map((commit) => {
    const { id } = commit;
    const parents = (commit.parents ?? []).filter((parent) => known.has(parent));
    const before = [...lanes];
    let lane = lanes.indexOf(id);
    if (lane < 0) {
      lane = lanes.indexOf(null);
      if (lane < 0) lane = lanes.length;
    }
    const after = before.map((each) => (each === id ? null : each));
    after[lane] = parents[0] ?? null;
    const out: number[] = [];
    for (const parent of parents.slice(1)) {
      let place = after.indexOf(parent);
      if (place < 0) {
        // Never the lane of the commit itself, which may have just ended.
        place = after.findIndex((each, index) => !each && index !== lane);
        if (place < 0) place = after.length;
        after[place] = parent;
      }
      out.push(place);
    }
    while (after.length && !after[after.length - 1]) after.pop();
    lanes = after.map((each) => each ?? null);
    return {
      commit,
      lane,
      /** Lanes that end in this commit, from above. */
      into: before.flatMap((each, index) => (each === id ? [index] : [])),
      /** Lanes that go on past it. */
      past: before.flatMap((each, index) => (each && each !== id && after[index] === each ? [index] : [])),
      out,
      goesOn: Boolean(parents[0]),
    };
  });
  return rows;
}

export function CommitsBase({
  commits = NONE,
  label = "Commits",
  selected,
  onSelect,
  empty = "No commits yet",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  parts,
  ...props
}: CommitsBaseProps & {
  parts?: {
    /** At the end of a row, before the time. */
    end?: (commit: Commit) => ReactNode;
    /** Under a row that is picked. */
    under?: (commit: Commit) => ReactNode;
  };
}) {
  const [kept, setKept] = useState<string | null>(null);
  const [stop, setStop] = useState(0);
  const picked = selected === undefined ? kept : selected;
  const rows = commitLanes(commits);
  const wide = Math.max(1, ...rows.map(({ lane, past, out }) => Math.max(lane, ...past, ...out) + 1));
  const x = (lane: number) => lane * LANE + 9;
  const middle = ROW / 2;
  const curve = (from: number, to: number, top: number, bottom: number) =>
    `M${x(from)} ${top}C${x(from)} ${(top + bottom) / 2} ${x(to)} ${(top + bottom) / 2} ${x(to)} ${bottom}`;
  return (
    <div
      {...props}
      {...dress({ accent, theme, motion, corners, className, style }, "w-full min-w-0 text-start text-sm")}
    >
      {rows.length === 0 ? (
        <p className="p-10 text-center text-(--btn-muted)">{empty}</p>
      ) : (
        <ul role="list" aria-label={label} onKeyDown={(event) => rove(event)} className="m-0 list-none p-0">
          {rows.map(({ commit, lane, into, past, out, goesOn }, index) => {
            const on = picked === commit.id;
            const merge = (commit.parents?.length ?? 0) > 1;
            const under = on && parts?.under?.(commit);
            // The lanes that go on run past whatever opens under the row.
            const below = [...new Set([...past, ...out, ...(goesOn ? [lane] : [])])];
            return (
              <li key={commit.id}>
                <div
                  className={cn(
                    "flex items-center rounded-[min(0.5rem,var(--btn-corner))] transition-colors duration-100",
                    on ? "bg-(--btn-soft-hover)" : "hover:bg-(--btn-soft)",
                  )}
                >
                  <button
                    type="button"
                    data-item=""
                    tabIndex={index === stop ? 0 : -1}
                    aria-current={on || undefined}
                    onFocus={() => setStop(index)}
                    onClick={() => {
                      setKept(on ? null : commit.id);
                      onSelect?.(commit.id);
                    }}
                    className={cn(
                      "flex min-w-0 flex-1 cursor-default items-center gap-3 rounded-[inherit] pe-3 text-start",
                      lineInside,
                    )}
                    style={{ height: ROW }}
                  >
                    <svg
                      aria-hidden
                      width={wide * LANE + 6}
                      height={ROW}
                      fill="none"
                      strokeWidth="1.5"
                      className="ms-1.5 shrink-0 overflow-visible stroke-(--btn-faint) rtl:-scale-x-100"
                    >
                      {past.map((each) => (
                        <path key={`p${each}`} stroke={hue(each)} d={`M${x(each)} 0V${ROW}`} />
                      ))}
                      {into.map((each) => (
                        <path key={`i${each}`} stroke={hue(each)} d={curve(each, lane, 0, middle)} />
                      ))}
                      {out.map((each) => (
                        <path key={`o${each}`} stroke={hue(each)} d={curve(lane, each, middle, ROW)} />
                      ))}
                      {goesOn && <path stroke={hue(lane)} d={`M${x(lane)} ${middle}V${ROW}`} />}
                      <circle
                        cx={x(lane)}
                        cy={middle}
                        r={merge ? 4 : 4.5}
                        stroke={hue(lane)}
                        fill={merge ? "var(--btn-panel)" : hue(lane)}
                      />
                    </svg>
                    <span className="flex min-w-0 flex-1 items-center gap-2">
                      {commit.refs?.map((ref) => (
                        <span
                          key={ref}
                          className={cn(
                            "max-w-32 shrink-0 truncate rounded-[min(0.25rem,var(--btn-corner))] border border-(--btn-line) px-1.5 leading-5",
                            fact,
                            "text-[0.75rem]",
                          )}
                        >
                          {ref}
                        </span>
                      ))}
                      <span className={cn("min-w-0 truncate", merge && "text-(--btn-muted)")}>
                        {merge && <span className="sr-only">Merge: </span>}
                        {commit.title}
                      </span>
                    </span>
                    {commit.author && (
                      <span className="hidden max-w-28 shrink-0 truncate text-[0.8125rem] text-(--btn-muted) sm:block">
                        {commit.author}
                      </span>
                    )}
                    {commit.time && <span className={cn("shrink-0 text-(--btn-muted)", fact)}>{commit.time}</span>}
                    <span className={cn("hidden shrink-0 text-(--btn-muted) sm:block", fact)}>
                      {commit.id.slice(0, 7)}
                    </span>
                  </button>
                  {parts?.end?.(commit)}
                </div>
                {under && (
                  <div className="flex gap-3">
                    <div aria-hidden className="relative ms-1.5 shrink-0" style={{ width: wide * LANE + 6 }}>
                      {below.map((each) => (
                        <span
                          key={each}
                          className="absolute inset-y-0 w-[1.5px] -translate-x-1/2 bg-(--btn-faint) rtl:translate-x-1/2"
                          style={{ insetInlineStart: x(each) }}
                        />
                      ))}
                    </div>
                    <div className="min-w-0 flex-1 py-2 pe-3">{under}</div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
