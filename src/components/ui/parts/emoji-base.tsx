"use client";

import { useId, useRef, useState, type ComponentProps, type KeyboardEvent, type ReactNode } from "react";
import { autofill } from "@/lib/autofill";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { lineInside } from "./button-parts";
import { emojiGroups, type Emoji, type EmojiGroup } from "./emoji-list";
import {
  HashIcon,
  HeartIcon,
  HistoryIcon,
  LeafIcon,
  LightbulbIcon,
  PlaneIcon,
  SearchIcon,
  SmileIcon,
  UtensilsIcon,
} from "./signs";
import { typed as field } from "./field-parts";
import { dress, panel } from "./dress";

export type { Emoji };
export type EmojiLabels = Partial<Record<EmojiGroup | "search" | "nothing", string>>;

export type EmojiBaseProps = Omit<ComponentProps<"div">, "children" | "onSelect"> &
  Look & {
    /** Runs with the one that was picked, and its name. */
    onPick?: (emoji: string, name: string) => void;
    /** What it is, for screen readers. */
    label?: string;
    /** The words it shows, for another language. */
    labels?: EmojiLabels;
    /** How many stand beside each other. */
    columns?: number;
    /** A panel with a line around it, or only the list, for a panel of your own. */
    variant?: "card" | "plain";
  };

const english: Record<EmojiGroup | "search" | "nothing", string> = {
  recent: "Used lately",
  smileys: "Smileys",
  hands: "Hands and people",
  nature: "Nature",
  food: "Food",
  places: "Places",
  things: "Things",
  signs: "Signs",
  search: "Search emoji",
  nothing: "Nothing found",
};
const icons: Record<EmojiGroup, ReactNode> = {
  recent: <HistoryIcon />,
  smileys: <SmileIcon />,
  hands: <HeartIcon />,
  nature: <LeafIcon />,
  food: <UtensilsIcon />,
  places: <PlaneIcon />,
  things: <LightbulbIcon />,
  signs: <HashIcon />,
};

export function EmojiBase({
  onPick,
  label = "Emoji",
  labels,
  columns = 8,
  variant = "card",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  recent,
  change = (each) => each.emoji,
  foot,
  ...props
}: EmojiBaseProps & {
  /** Stands first. */
  recent?: readonly Emoji[];
  /** Draws one another way, such as in another tone. */
  change?: (each: Emoji, group: EmojiGroup) => string;
  /** Stands under the list. */
  foot?: ReactNode;
}) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const [typed, setTyped] = useState("");
  const [stop, setStop] = useState<string | null>(null);
  const text = { ...english, ...labels };
  const across = Math.max(4, columns);
  const words = typed.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const all = { ...(recent?.length && !words.length ? { recent } : {}), ...emojiGroups() } as Partial<
    Record<EmojiGroup, readonly Emoji[]>
  >;
  const groups = (Object.entries(all) as [EmojiGroup, readonly Emoji[]][])
    .map(([group, list]) => ({
      group,
      list: words.length ? list.filter((each) => words.every((word) => each.words.includes(word))) : list,
    }))
    .filter(({ list }) => list.length);
  const first = groups[0] && `${groups[0].group}-0`;
  const tab =
    stop && groups.some(({ group, list }) => list.some((_, index) => `${group}-${index}` === stop)) ? stop : first;
  const reach = (key: string) => {
    setStop(key);
    box.current?.querySelector<HTMLElement>(`[data-emoji="${key}"]`)?.focus();
  };

  function go(event: KeyboardEvent<HTMLDivElement>) {
    const now = (event.target as HTMLElement).dataset.emoji;
    if (!now) return;
    // Every line of every group, so that up and down go from one group to the next.
    const lines = groups.flatMap(({ group, list }) =>
      Array.from({ length: Math.ceil(list.length / across) }, (_, line) =>
        list.slice(line * across, (line + 1) * across).map((_, place) => `${group}-${line * across + place}`),
      ),
    );
    const y = lines.findIndex((each) => each.includes(now));
    const x = lines[y].indexOf(now);
    const flat = lines.flat();
    const at = flat.indexOf(now);
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl" ? -1 : 1;
    const line = (to: number) => lines[to] && (lines[to][x] ?? lines[to].at(-1));
    const next = {
      ArrowRight: flat[at + rtl],
      ArrowLeft: flat[at - rtl],
      ArrowDown: line(y + 1),
      ArrowUp: line(y - 1),
      Home: lines[y][0],
      End: lines[y].at(-1),
      PageDown: line(Math.min(lines.length - 1, y + 5)),
      PageUp: line(Math.max(0, y - 5)),
    }[event.key];
    if (event.key === "ArrowUp" && y === 0) {
      event.preventDefault();
      box.current?.querySelector("input")?.focus();
    } else if (next) {
      event.preventDefault();
      reach(next);
    }
  }

  return (
    <div
      role="group"
      aria-label={label}
      {...props}
      ref={box}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "flex w-full max-w-80 min-w-0 flex-col text-start text-sm",
        variant === "card" && panel,
      )}
    >
      <div className="flex items-center gap-2 px-3 pt-3 pb-2">
        <SearchIcon size={16} className="shrink-0 text-(--btn-muted)" />
        <input
          {...autofill()}
          type="search"
          aria-label={text.search}
          placeholder={text.search}
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
          onKeyDown={(event) => {
            const [found] = groups[0]?.list ?? [];
            if (event.key === "ArrowDown" && first) {
              event.preventDefault();
              reach(first);
            } else if (event.key === "Enter" && words.length && found) {
              event.preventDefault();
              onPick?.(change(found, groups[0].group), found.name);
            }
          }}
          className={cn(field, "flex-1 [&::-webkit-search-cancel-button]:appearance-none")}
        />
      </div>
      {!words.length && (
        <div
          role="group"
          aria-label={`${label}: groups`}
          className="flex justify-between border-b border-(--btn-line) px-2 pb-1.5"
        >
          {groups.map(({ group }) => (
            <button
              key={group}
              type="button"
              aria-label={text[group]}
              title={text[group]}
              onClick={() => {
                const part = document.getElementById(`${id}-${group}`);
                if (part?.parentElement) part.parentElement.scrollTop = part.offsetTop;
              }}
              className={cn(
                "grid size-8 cursor-pointer place-items-center rounded-[min(0.5rem,var(--btn-corner))] text-(--btn-muted) transition-colors duration-150 hover:bg-(--btn-soft) hover:text-(--btn-text) [&_svg]:size-4",
                lineInside,
              )}
            >
              {icons[group]}
            </button>
          ))}
        </div>
      )}
      <div
        onKeyDown={go}
        className={cn(
          "relative h-60 min-h-0 overflow-y-auto overscroll-contain px-2 pb-2 [scrollbar-width:thin]",
          words.length > 0 && "border-t border-(--btn-line)",
        )}
      >
        {groups.map(({ group, list }) => (
          <div key={group} id={`${id}-${group}`} role="group" aria-labelledby={`${id}-${group}-name`} className="pt-2">
            <p id={`${id}-${group}-name`} className="px-1 pb-1 text-[0.75rem] font-medium text-(--btn-muted)">
              {text[group]}
            </p>
            <div className="grid" style={{ gridTemplateColumns: `repeat(${across}, minmax(0, 1fr))` }}>
              {list.map((each, index) => {
                const key = `${group}-${index}`;
                return (
                  <button
                    key={each.emoji}
                    type="button"
                    data-emoji={key}
                    tabIndex={key === tab ? 0 : -1}
                    aria-label={each.name}
                    title={each.name}
                    onFocus={() => setStop(key)}
                    onClick={() => onPick?.(change(each, group), each.name)}
                    className={cn(
                      "grid aspect-square cursor-pointer place-items-center rounded-[min(0.5rem,var(--btn-corner))] text-xl leading-none hover:bg-(--btn-soft) focus-visible:bg-(--btn-soft)",
                      lineInside,
                    )}
                  >
                    {change(each, group)}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
        {!groups.length && <p className="py-10 text-center text-(--btn-muted)">{text.nothing}</p>}
      </div>
      <span role="status" className="sr-only">
        {words.length
          ? groups.length
            ? `${groups.reduce((sum, { list }) => sum + list.length, 0)}`
            : text.nothing
          : ""}
      </span>
      {foot}
    </div>
  );
}
