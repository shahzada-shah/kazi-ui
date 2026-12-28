"use client";

import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { hue, fact, lineInside } from "./button-parts";
import type { MenuItem } from "./menu-parts";
import { MenuButton } from "./menu-button";
import { ArrowDownIcon, ArrowRightIcon, ArrowUpIcon, MoreIcon } from "./signs";
import { dress, panel } from "./dress";

export type KanbanCard = {
  id: string;
  title: string;
  /** More about it, in a line or two. */
  detail?: ReactNode;
  /** Small things under it, such as a Badge or an Avatar. */
  footer?: ReactNode;
};
export type KanbanColumn = {
  id: string;
  title: string;
  cards: readonly KanbanCard[];
};

export type KanbanBaseProps = Omit<ComponentProps<"div">, "children" | "defaultValue"> &
  Look & {
    /** The columns with their cards, when you keep them yourself. */
    value?: readonly KanbanColumn[];
    /** The columns at the start. */
    defaultValue?: readonly KanbanColumn[];
    /** Runs with all columns after a card moved. */
    onValueChange?: (columns: readonly KanbanColumn[]) => void;
    /** Runs when someone presses a card. */
    onCardPress?: (card: KanbanCard, column: KanbanColumn) => void;
    /** What it shows, for screen readers. */
    label?: string;
    /** Shown in a column without cards. */
    empty?: ReactNode;
    /** What the menu of a card says. */
    labels?: { menu?: string; move?: string; up?: string; down?: string };
  };

/** Puts a card at a place in a column. */
export function moveCard(
  columns: readonly KanbanColumn[],
  id: string,
  to: string,
  at: number,
): readonly KanbanColumn[] {
  const card = columns.flatMap(({ cards }) => cards).find((each) => each.id === id);
  if (!card) return columns;
  return columns.map((column) => {
    const cards = column.cards.filter((each) => each.id !== id);
    if (column.id === to) cards.splice(Math.max(0, Math.min(at, cards.length)), 0, card);
    return cards.length === column.cards.length && cards.every((each, index) => each === column.cards[index])
      ? column
      : { ...column, cards };
  });
}

type Move = (id: string, to: string, at: number) => void;
export type KanbanParts = {
  /** Adds to a card. */
  card?: (card: KanbanCard, column: KanbanColumn, index: number, move: Move) => ComponentProps<"li">;
  /** Adds to a column. */
  column?: (column: KanbanColumn, move: Move) => ComponentProps<"section">;
  /** Shown before the title of a column. */
  head?: (column: KanbanColumn) => ReactNode;
  /** Columns that show only their title. */
  folded?: readonly string[];
  /** Hears a key on a card first. */
  onCardKey?: (event: KeyboardEvent<HTMLElement>, card: KanbanCard, column: KanbanColumn, move: Move) => void;
};

const NONE: readonly KanbanColumn[] = [];

export function KanbanBase({
  value,
  defaultValue = NONE,
  onValueChange,
  onCardPress,
  label = "Board",
  empty = "No cards",
  labels,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  parts,
  ...props
}: KanbanBaseProps & { parts?: KanbanParts }) {
  const id = useId();
  const looks = { accent, theme, motion, corners };
  const root = useRef<HTMLDivElement>(null);
  const [columns, setColumns] = useKept(value, defaultValue, onValueChange);
  const [said, setSaid] = useState("");
  // The keyboard goes along with a card that moved.
  const [moved, setMoved] = useState<{ id: string } | null>(null);
  useLayoutEffect(() => {
    if (moved) root.current?.querySelector<HTMLElement>(`[data-card="${CSS.escape(moved.id)}"]`)?.focus();
  }, [moved]);
  const move: Move = (card, to, at) => {
    const next = moveCard(columns, card, to, at);
    if (next.every((column, index) => column === columns[index])) return;
    setMoved({ id: card });
    setColumns(next);
    const column = next.find((each) => each.id === to)!;
    setSaid(
      `${column.cards.find((each) => each.id === card)?.title} moved to ${column.title}, ${column.cards.findIndex((each) => each.id === card) + 1} of ${column.cards.length}`,
    );
  };
  function keys(event: KeyboardEvent<HTMLDivElement>) {
    const from = event.target as HTMLElement;
    if (event.defaultPrevented || from.dataset.card === undefined || event.altKey) return;
    const lists = [...event.currentTarget.querySelectorAll<HTMLElement>("[data-column]")].map((column) => [
      ...column.querySelectorAll<HTMLElement>("[data-card]"),
    ]);
    const at = lists.findIndex((list) => list.includes(from));
    const row = lists[at].indexOf(from);
    let next: HTMLElement | undefined;
    if (event.key === "ArrowDown") next = lists[at][row + 1];
    else if (event.key === "ArrowUp") next = lists[at][row - 1];
    else if (/^Arrow(Left|Right)$/.test(event.key)) {
      const way =
        (event.key === "ArrowRight" ? 1 : -1) * (getComputedStyle(event.currentTarget).direction === "rtl" ? -1 : 1);
      for (let index = at + way; lists[index] && !next; index += way)
        next = lists[index][Math.min(row, lists[index].length - 1)];
    } else return;
    event.preventDefault();
    next?.focus();
  }
  return (
    <div {...props} {...dress({ ...looks, className, style }, "w-full min-w-0 text-start text-sm")}>
      <div
        ref={root}
        role="group"
        aria-label={label}
        onKeyDown={keys}
        className="flex snap-x items-start gap-3 overflow-x-auto overscroll-x-contain pb-2 [contain:inline-size] [scrollbar-width:thin]"
      >
        {columns.map((column, place) => {
          const folded = parts?.folded?.includes(column.id);
          const more = parts?.column?.(column, move);
          return (
            <section
              key={column.id}
              aria-labelledby={`${id}-${column.id}`}
              data-column={column.id}
              {...more}
              className={cn(
                "min-w-0 snap-start rounded-(--btn-round) border border-(--btn-line) bg-(--btn-well) p-1.5",
                folded ? "w-11 shrink-0" : "min-w-56 flex-1 basis-0",
                more?.className,
              )}
            >
              <div className={cn("flex items-center gap-2", folded ? "flex-col py-1" : "h-9 ps-2.5")}>
                {parts?.head?.(column)}
                <span aria-hidden className="size-2 shrink-0 rounded-full" style={{ background: hue(place) }} />
                <h3
                  id={`${id}-${column.id}`}
                  className={cn("min-w-0 truncate font-medium", folded ? "py-1 [writing-mode:vertical-rl]" : "")}
                >
                  {column.title}
                </h3>
                <span className={cn("text-(--btn-muted)", fact)}>{column.cards.length}</span>
              </div>
              {!folded && (
                <ul role="list" className="m-0 grid min-h-16 list-none content-start gap-1.5 p-0">
                  {column.cards.length === 0 && (
                    <li className="grid h-16 place-items-center rounded-[min(0.625rem,var(--btn-corner))] border border-dashed border-(--btn-line) text-[0.8125rem] text-(--btn-muted)">
                      {empty}
                    </li>
                  )}
                  {column.cards.map((card, index) => {
                    const others = columns.filter((each) => each !== column);
                    const items: (MenuItem | "line")[] = [
                      ...others.map((each) => ({
                        label: `${labels?.move ?? "Move to"} ${each.title}`,
                        icon: <ArrowRightIcon className="rtl:-scale-x-100" />,
                        onSelect: () => move(card.id, each.id, each.cards.length),
                      })),
                      ...(others.length ? (["line"] as const) : []),
                      {
                        label: labels?.up ?? "Move up",
                        icon: <ArrowUpIcon />,
                        disabled: index === 0,
                        onSelect: () => move(card.id, column.id, index - 1),
                      },
                      {
                        label: labels?.down ?? "Move down",
                        icon: <ArrowDownIcon />,
                        disabled: index === column.cards.length - 1,
                        onSelect: () => move(card.id, column.id, index + 1),
                      },
                    ];
                    const added = parts?.card?.(card, column, index, move);
                    return (
                      <li
                        key={card.id}
                        {...added}
                        className={cn(
                          panel,
                          "relative rounded-[min(0.625rem,var(--btn-corner))] p-3",
                          added?.className,
                        )}
                      >
                        <button
                          type="button"
                          data-card={card.id}
                          onClick={() => onCardPress?.(card, column)}
                          onKeyDown={(event) => parts?.onCardKey?.(event, card, column, move)}
                          className={cn(
                            "block w-[calc(100%-1.75rem)] cursor-pointer text-start font-medium text-pretty after:absolute after:inset-0 after:rounded-[inherit]",
                            "outline-none focus-visible:after:outline-1 focus-visible:after:-outline-offset-3 focus-visible:after:outline-solid focus-visible:after:outline-current",
                            lineInside,
                            "focus-visible:outline-0!",
                          )}
                        >
                          {card.title}
                        </button>
                        {card.detail && (
                          <div className="mt-1 text-[0.8125rem] leading-normal text-pretty text-(--btn-muted)">
                            {card.detail}
                          </div>
                        )}
                        {card.footer && (
                          <div className="relative mt-3 flex flex-wrap items-center gap-2">{card.footer}</div>
                        )}
                        <span className="absolute end-1 top-1 z-1">
                          <MenuButton
                            items={items}
                            label={`${labels?.menu ?? "Move"} ${card.title}`}
                            icon={<MoreIcon />}
                            looks={looks}
                          />
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          );
        })}
      </div>
      <span role="status" className="sr-only">
        {said}
      </span>
    </div>
  );
}
