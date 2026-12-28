"use client";

import { Fragment, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import { Button } from "../button";
import { edged, fact, lineInside } from "./button-parts";
import { Framed, type FramedProps } from "./framed";
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon } from "./signs";

export type TransferItem = { label: string; value?: string; hint?: string; disabled?: boolean };
type Row = TransferItem & { value: string };

export type TransferBaseProps = FramedProps & {
  /** Everything there is, on either side. */
  items?: readonly (string | TransferItem)[];
  /** What is on the second side, in order. */
  value?: string[];
  /** What is on the second side at the start. */
  defaultValue?: string[];
  /** Runs when something moves. */
  onValueChange?: (value: string[]) => void;
  /** What the two sides are called. */
  names?: readonly [string, string];
  /** What the buttons do, for screen readers. */
  labels?: { add?: string; remove?: string };
  /** The name of the value in a form. It is sent once for each. */
  name?: string;
};

const NONE: string[] = [];

/** Two lists, and what moves between them. */
export function TransferBase({
  items = NONE,
  value,
  defaultValue = NONE,
  onValueChange,
  names = ["Available", "Chosen"],
  labels,
  name,
  disabled,
  above,
  foot,
  onRowKey,
  ...given
}: TransferBaseProps & {
  /** Drawn over the rows of a side. Gives back what of it shows. */
  above?: (side: 0 | 1) => { field: ReactNode; fits: (row: Row) => boolean };
  foot?: (picked: string[], chosen: string[], change: (next: string[]) => void) => ReactNode;
  /** Answers yes when it took the key. */
  onRowKey?: (
    event: KeyboardEvent,
    row: string,
    side: 0 | 1,
    chosen: string[],
    change: (next: string[]) => void,
  ) => boolean;
}) {
  const id = useId();
  const all: Row[] = items.map((item) =>
    typeof item === "string" ? { label: item, value: item } : { ...item, value: item.value ?? item.label },
  );
  const [chosen, setChosen] = useKept(value, defaultValue, onValueChange);
  const [marked, setMarked] = useState<string[]>([]);
  const [said, setSaid] = useState("");
  const sides = [
    all.filter((row) => !chosen.includes(row.value)),
    chosen.flatMap((each) => all.find((row) => row.value === each) ?? []),
  ];
  const markedIn = (side: 0 | 1) => sides[side].filter((row) => marked.includes(row.value)).map((row) => row.value);
  const move = (values: string[], to: 0 | 1) => {
    if (!values.length) return;
    setChosen(to ? [...chosen, ...values] : chosen.filter((each) => !values.includes(each)));
    setMarked(marked.filter((each) => !values.includes(each)));
    setSaid(`${values.length} moved to ${names[to]}`);
  };
  const toggle = (row: string) =>
    setMarked(marked.includes(row) ? marked.filter((each) => each !== row) : [...marked, row]);
  const buttons = (
    <div className="flex items-center justify-center gap-1 sm:flex-col">
      <Button
        size="small"
        variant="soft"
        icon={<ArrowRightIcon className="max-sm:rotate-90 sm:rtl:rotate-180" />}
        aria-label={labels?.add ?? `Move to ${names[1]}`}
        disabled={disabled || !markedIn(0).length}
        onClick={() => move(markedIn(0), 1)}
      />
      <Button
        size="small"
        variant="soft"
        icon={<ArrowLeftIcon className="max-sm:rotate-90 sm:rtl:rotate-180" />}
        aria-label={labels?.remove ?? `Move to ${names[0]}`}
        disabled={disabled || !markedIn(1).length}
        onClick={() => move(markedIn(1), 0)}
      />
    </div>
  );
  return (
    <Framed id={id} group given={{ ...given, disabled }}>
      <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        {([0, 1] as const).map((side) => {
          const extra = above?.(side);
          const rows = sides[side].filter((row) => extra?.fits(row) ?? true);
          return (
            <Fragment key={side}>
              {side === 1 && buttons}
              <div
                className={cn(
                  edged,
                  "flex min-w-0 flex-col rounded-[min(0.875rem,var(--btn-corner))] [--fill:var(--btn-panel)]",
                )}
              >
                <p className="flex items-baseline justify-between gap-2 border-b border-(--btn-line) px-3 py-2 text-[0.93em] font-medium">
                  <span id={`${id}-side-${side}`}>{names[side]}</span>
                  <span className={cn("text-(--btn-muted)", fact)}>
                    {markedIn(side).length ? `${markedIn(side).length} of ${sides[side].length}` : sides[side].length}
                  </span>
                </p>
                {extra && <div className="p-1.5 pb-0">{extra.field}</div>}
                <List
                  named={`${id}-side-${side}`}
                  rows={rows}
                  marked={marked}
                  off={disabled}
                  onMark={toggle}
                  onAll={(values) =>
                    setMarked([...marked.filter((each) => !sides[side].some((row) => row.value === each)), ...values])
                  }
                  onMove={(row) => move(marked.includes(row) ? markedIn(side) : [row], side ? 0 : 1)}
                  onKey={(event, row) => onRowKey?.(event, row, side, chosen, setChosen) ?? false}
                />
                {side === 1 && foot?.(markedIn(1), chosen, setChosen)}
              </div>
            </Fragment>
          );
        })}
      </div>
      {name && chosen.map((each) => <input key={each} type="hidden" name={name} value={each} />)}
      <span role="status" className="sr-only">
        {said}
      </span>
    </Framed>
  );
}

type ListProps = {
  named: string;
  rows: Row[];
  marked: string[];
  off?: boolean;
  onMark: (row: string) => void;
  onAll: (rows: string[]) => void;
  onMove: (row: string) => void;
  onKey: (event: KeyboardEvent, row: string) => boolean;
};

function List({ named, rows, marked, off, onMark, onAll, onMove, onKey }: ListProps) {
  const box = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState<string>();
  const usable = rows.filter((row) => !row.disabled);
  const stop = usable.some((row) => row.value === at) ? at : usable[0]?.value;
  function keys(event: KeyboardEvent<HTMLDivElement>) {
    const now = usable.findIndex((row) => row.value === stop);
    if (now < 0 || off || (stop && onKey(event, stop))) return;
    const to = { ArrowDown: now + 1, ArrowUp: now - 1, Home: 0, End: usable.length - 1 }[event.key];
    if (to !== undefined) {
      event.preventDefault();
      const next = usable[Math.max(0, Math.min(usable.length - 1, to))].value;
      setAt(next);
      box.current?.querySelector<HTMLElement>(`[data-row="${CSS.escape(next)}"]`)?.focus();
      if (event.shiftKey && !marked.includes(next)) onMark(next);
    } else if (event.key === " ") {
      event.preventDefault();
      onMark(stop!);
    } else if (event.key === "Enter") {
      event.preventDefault();
      // The next one takes its place, so someone can go on.
      const next = (usable[now + 1] ?? usable[now - 1])?.value;
      onMove(stop!);
      setAt(next);
      requestAnimationFrame(() =>
        (next ? box.current?.querySelector<HTMLElement>(`[data-row="${CSS.escape(next)}"]`) : box.current)?.focus(),
      );
    } else if (event.key.toLowerCase() === "a" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      onAll(usable.every((row) => marked.includes(row.value)) ? [] : usable.map((row) => row.value));
    }
  }
  return (
    <div
      ref={box}
      // A list with nothing in it is no list to choose from.
      role={rows.length ? "listbox" : "group"}
      aria-multiselectable={rows.length ? true : undefined}
      aria-labelledby={named}
      tabIndex={rows.length ? undefined : 0}
      onKeyDown={keys}
      className={cn(
        "h-52 overflow-y-auto overscroll-contain rounded-[inherit] p-1.5 [scrollbar-width:thin]",
        lineInside,
      )}
    >
      {rows.map((row) => {
        const on = marked.includes(row.value);
        return (
          <div
            key={row.value}
            data-row={row.value}
            role="option"
            aria-selected={on}
            aria-disabled={row.disabled || off || undefined}
            tabIndex={!off && row.value === stop ? 0 : -1}
            onFocus={() => setAt(row.value)}
            onClick={() => !off && !row.disabled && onMark(row.value)}
            onDoubleClick={() => !off && !row.disabled && onMove(row.value)}
            className={cn(
              "flex items-center gap-2 rounded-[min(0.5rem,var(--btn-corner))] px-2 py-1.5 select-none",
              lineInside,
              row.disabled ? "opacity-45" : "cursor-pointer hover:bg-(--btn-soft)",
              on && "bg-(--btn-soft) font-medium",
            )}
          >
            <span
              aria-hidden
              className={cn(
                "grid size-4 shrink-0 place-items-center rounded-[min(0.25rem,var(--btn-corner))] border",
                on ? "border-(--btn-solid) bg-(--btn-solid) text-(--btn-on)" : "border-(--btn-faint)",
              )}
            >
              {on && <CheckIcon weight="bold" size="0.625rem" />}
            </span>
            <span className="min-w-0 flex-1 truncate">{row.label}</span>
            {row.hint && <span className="shrink-0 text-[0.8125rem] font-normal text-(--btn-muted)">{row.hint}</span>}
          </div>
        );
      })}
      {rows.length === 0 && (
        <p className="grid h-full place-items-center text-[0.8125rem] text-(--btn-muted)">Nothing here</p>
      )}
    </div>
  );
}
