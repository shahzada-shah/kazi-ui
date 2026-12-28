"use client";

import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { autofill } from "@/lib/autofill";
import { cn } from "@/lib/cn";
import { pull } from "@/lib/pull";
import { Button } from "../button";
import { edged, lineInside, useStill } from "./button-parts";
import { fieldButton, typed } from "./field-parts";
import { Framed, noteId, type FramedProps } from "./framed";
import { CloseIcon, GripIcon, PlusIcon } from "./signs";

export type RowsBaseProps = Omit<ComponentProps<"div">, "children" | "defaultValue"> &
  FramedProps & {
    /** The most rows there can be. */
    max?: number;
    /** The words an empty row shows. */
    placeholder?: string;
    /** What the button for one more says. */
    addLabel?: string;
    /** Keeps the rows where they are. */
    fixed?: boolean;
    /** The name of the values in a form. It is sent once for each row. */
    name?: string;
    /** The words screen readers hear. */
    labels?: { row?: string; remove?: string; move?: string };
  };

export type RowBox = {
  /** What goes on the field, or on the first of them. */ field: ComponentProps<"input">;
  /** The same for another field in the row. */ other: ComponentProps<"input">;
};

type Draw<Value> = (value: Value, set: (value: Value) => void, box: RowBox) => ReactNode;
const Drawn = <Value,>({
  draw,
  value,
  set,
  box,
}: {
  draw: Draw<Value>;
  value: Value;
  set: (value: Value) => void;
  box: RowBox;
}) => draw(value, set, box);

/** One row for each value. Enter makes the next one, and Backspace in an empty one takes it away. */
export function RowsBase<Value>({
  values,
  onValues,
  blank,
  isBlank,
  check,
  draw,
  wire,
  max = Infinity,
  placeholder,
  addLabel = "Add another",
  fixed = false,
  name,
  labels,
  label = "List",
  hint,
  error,
  size = "medium",
  disabled,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  id,
  ...props
}: RowsBaseProps & {
  values: readonly Value[];
  onValues: (values: Value[]) => void;
  blank: Value;
  isBlank: (value: Value) => boolean;
  /** What is wrong with a row, once someone has left it. */
  check?: (value: Value, index: number) => ReactNode;
  draw: Draw<Value>;
  /** What is sent in a form. */
  wire: (value: Value) => string;
}) {
  const own = useId();
  const base = id ?? own;
  const looks = { accent, theme, motion, corners };
  const still = useStill(motion);
  const say = { row: "Row", remove: "Remove", move: "Move", ...labels };
  const list = useRef<HTMLOListElement>(null);
  // Every row keeps its own key, so a row that moves takes its field along.
  const [kept, setKept] = useState<{ keys: number[]; next: number }>({
    keys: values.map((_, index) => index),
    next: values.length,
  });
  const keys = values.map((_, index) => kept.keys[index] ?? kept.next + index);
  const [left, setLeft] = useState<readonly number[]>([]);
  const [held, setHeld] = useState<number | null>(null);
  const [said, setSaid] = useState("");
  const wants = useRef<{ key: number; handle?: boolean } | null>(null);
  const tops = useRef(new Map<number, number>());

  // The row someone is on keeps the focus, and the others glide to their new place.
  useLayoutEffect(() => {
    const rows = [...(list.current?.children ?? [])] as HTMLElement[];
    const now = new Map<number, number>();
    for (const row of rows) {
      const key = Number(row.dataset.key);
      const top = row.offsetTop;
      const before = tops.current.get(key);
      now.set(key, top);
      if (!still && before !== undefined && before !== top)
        row.animate([{ translate: `0 ${before - top}px` }, { translate: "0 0" }], {
          duration: 200,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        });
    }
    tops.current = now;
    const want = wants.current;
    wants.current = null;
    if (want)
      list.current
        ?.querySelector<HTMLElement>(`[data-key="${want.key}"] ${want.handle ? "[data-handle]" : "input"}`)
        ?.focus({ preventScroll: true });
  });

  const change = (nextKeys: number[], next: Value[], more = 0) => {
    setKept({ keys: nextKeys, next: kept.next + values.length + more });
    onValues(next);
  };
  const add = (after: number) => {
    if (values.length >= max) return;
    const key = kept.next + values.length;
    wants.current = { key };
    change(
      [...keys.slice(0, after + 1), key, ...keys.slice(after + 1)],
      [...values.slice(0, after + 1), blank, ...values.slice(after + 1)],
      1,
    );
    setSaid(`${say.row} ${after + 2}`);
  };
  const remove = (index: number) => {
    const to = keys[index - 1] ?? keys[index + 1];
    if (to !== undefined) wants.current = { key: to };
    change(
      keys.filter((_, at) => at !== index),
      values.filter((_, at) => at !== index),
    );
    setSaid(`${say.row} ${index + 1}: removed`);
  };
  const move = (from: number, to: number) => {
    if (to < 0 || to >= values.length || to === from) return;
    const shift = <Kind,>(all: readonly Kind[]) => {
      const next = all.filter((_, at) => at !== from);
      next.splice(to, 0, all[from]);
      return next;
    };
    wants.current = { key: keys[from], handle: true };
    change(shift(keys), shift(values));
    setSaid(`${say.row} ${from + 1} is now ${to + 1} of ${values.length}`);
  };
  const latest = useRef({ keys, move });
  useLayoutEffect(() => void (latest.current = { keys, move }));

  function drag(event: PointerEvent<HTMLButtonElement>, key: number) {
    if (disabled) return;
    event.preventDefault();
    event.currentTarget.focus();
    setHeld(key);
    pull(event, {
      move(_, __, moved) {
        const rows = [...(list.current?.children ?? [])] as HTMLElement[];
        const from = latest.current.keys.indexOf(key);
        const over = rows.findIndex((row, index) => {
          const box = row.getBoundingClientRect();
          return (
            index !== from &&
            (index < from
              ? moved.clientY < box.top + box.height / 2
              : moved.clientY > box.top + box.height / 2 && moved.clientY < box.bottom)
          );
        });
        if (over >= 0) latest.current.move(from, over);
      },
      end: () => setHeld(null),
    });
  }
  function press(event: KeyboardEvent<HTMLInputElement>, index: number) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Enter") {
      event.preventDefault();
      add(index);
    } else if (event.key === "Backspace" && isBlank(values[index]) && values.length > 1) {
      event.preventDefault();
      remove(index);
    }
  }
  const full = values.length >= max;
  return (
    <Framed
      {...props}
      id={base}
      group
      given={{
        label,
        hint: hint ?? (Number.isFinite(max) ? `${values.length} of ${max}` : undefined),
        error,
        size,
        disabled,
        ...looks,
        className,
        style,
      }}
    >
      <ol ref={list} aria-labelledby={`${base}-name`} className="relative m-0 grid list-none gap-1.5 p-0">
        {values.map((value, index) => {
          const key = keys[index];
          const wrong = left.includes(key) ? check?.(value, index) : undefined;
          const note = wrong ? `${base}-${key}` : undefined;
          const box = {
            ...autofill(),
            disabled,
            "aria-invalid": Boolean(wrong) || undefined,
            "aria-describedby": note,
            onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => press(event, index),
            className: cn(typed, "h-full flex-1"),
          };
          return (
            <li key={key} data-key={key} className="relative">
              <div
                onBlur={(event) =>
                  !event.currentTarget.contains(event.relatedTarget) && !left.includes(key) && setLeft([...left, key])
                }
                className={cn(
                  "flex h-(--btn) items-center gap-1 rounded-[min(0.6875rem,var(--btn-corner))] pe-3",
                  fixed ? "ps-3" : "ps-1",
                  edged,
                  "[--fill:var(--btn-well)] focus-within:[--btn-edge:linear-gradient(var(--btn-tone),var(--btn-tone))]",
                  wrong && "[--btn-edge:linear-gradient(var(--btn-red),var(--btn-red))]",
                  held === key && "[--fill:var(--btn-float)]",
                )}
              >
                {!fixed && (
                  <button
                    type="button"
                    data-handle=""
                    disabled={disabled}
                    aria-label={`${say.move} ${say.row.toLowerCase()} ${index + 1}`}
                    onPointerDown={(event) => drag(event, key)}
                    onKeyDown={(event) => {
                      const by = { ArrowUp: -1, ArrowDown: 1 }[event.key];
                      if (!by) return;
                      event.preventDefault();
                      move(index, index + by);
                    }}
                    className={cn(
                      "grid size-7 shrink-0 cursor-grab touch-none place-items-center rounded-[min(0.4375rem,var(--btn-corner))] text-(--btn-muted) hover:text-(--btn-tone) active:cursor-grabbing disabled:cursor-default",
                      lineInside,
                    )}
                  >
                    <GripIcon size={16} />
                  </button>
                )}
                <Drawn
                  draw={draw}
                  value={value}
                  set={(next) => onValues(values.map((each, at) => (at === index ? next : each)))}
                  box={{ field: { ...box, placeholder, "aria-label": `${say.row} ${index + 1}` }, other: box }}
                />
                <button
                  type="button"
                  disabled={disabled}
                  aria-label={`${say.remove} ${say.row.toLowerCase()} ${index + 1}`}
                  onClick={() => remove(index)}
                  className={fieldButton}
                >
                  <CloseIcon size={14} />
                </button>
              </div>
              {wrong && (
                <p id={note} role="status" className="pt-1.5 text-[0.8125rem] leading-snug text-(--btn-red)">
                  {wrong}
                </p>
              )}
              {name && !disabled && <input type="hidden" name={name} value={wire(value)} />}
            </li>
          );
        })}
      </ol>
      <Button
        {...looks}
        variant="quiet"
        size="small"
        icon={<PlusIcon />}
        disabled={disabled || full}
        aria-describedby={noteId(base, { hint, error })}
        onClick={() => add(values.length - 1)}
        className={values.length ? "mt-1.5" : undefined}
      >
        {addLabel}
      </Button>
      <span role="status" className="sr-only">
        {said}
      </span>
    </Framed>
  );
}
