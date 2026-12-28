"use client";

import { onScreen } from "@/lib/on-screen";
import { useRef, useState, type ComponentProps, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { useKept } from "@/hooks/use-kept";
import { lineInside } from "./button-parts";
import type { ButtonSize } from "./button-props";
import { CheckIcon } from "./signs";
import { dress } from "./dress";

export type SeatRow = {
  /** What the row is called, such as `A`. */
  name: string;
  /** Its seats from start to end. `null` leaves a gap, such as for an aisle. */
  seats: readonly (string | number | null)[];
};

export type SeatsBaseProps = Omit<ComponentProps<"div">, "children" | "defaultValue"> &
  Look & {
    /** The rows from the front to the back. A seat is known by its row and its name, such as `A4`. */
    rows?: readonly SeatRow[];
    /** The seats somebody has already. */
    taken?: readonly string[];
    /** The picked seats, when you keep them yourself. */
    value?: readonly string[];
    /** The picked seats at the start. */
    defaultValue?: readonly string[];
    /** Called with every seat that is picked. */
    onValueChange?: (seats: string[]) => void;
    /** The most seats someone can pick. */
    max?: number;
    /** What it is, for screen readers. */
    label?: string;
    /** What is at the front, such as `Bow` or `Stage`. */
    front?: string;
    /** How large it is. */
    size?: ButtonSize;
    /** Off: it can be seen, and not used. */
    disabled?: boolean;
    /** The words it uses, for another language. */
    labels?: Partial<typeof words>;
  };

const words = { free: "Free", picked: "Picked", taken: "Taken", row: "Row", seat: "seat" };
const sizes = {
  small: "[--seat:1.5rem] text-[0.75rem]",
  medium: "[--seat:2rem] text-[0.8125rem]",
  large: "[--seat:2.5rem] text-sm",
};
const NONE: readonly never[] = [];
export type SeatSection = { label?: ReactNode; rows: readonly SeatRow[] };

/** A free one is a box, a picked one is full and has a check, and a taken one is struck through. */
const shape = {
  free: "border-(--btn-faint) bg-(--btn-panel) text-(--btn-text)",
  picked: "border-(--btn-solid) bg-(--btn-solid) text-(--btn-on)",
  taken:
    "border-transparent bg-(--btn-soft) text-(--btn-faint) after:absolute after:h-px after:w-[calc(var(--seat)*0.9)] after:-rotate-45 after:bg-current",
};
const seatShape =
  "relative grid size-(--seat) place-items-center rounded-[min(0.5rem,var(--btn-corner))] border font-mono tabular-nums";

export function SeatsBase({
  rows = NONE,
  taken = NONE,
  value,
  defaultValue = NONE,
  onValueChange,
  max,
  label = "Seats",
  front,
  size = "medium",
  disabled = false,
  labels,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  sections = [{ rows }],
  foot,
  ...props
}: SeatsBaseProps & {
  /** More than one part, each with rows of its own. */
  sections?: readonly SeatSection[];
  /** Stands under the seats. It hears what is picked, and can take a seat back. */
  foot?: (picked: readonly string[], drop: (seat: string) => void) => ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const text = { ...words, ...labels };
  const [picked, setPicked] = useKept<readonly string[]>(value, defaultValue, (next) => onValueChange?.([...next]));
  const [stop, setStop] = useState<string | null>(null);
  const all = sections.flatMap((section) => section.rows);
  const ids = all.map(({ name, seats }) => seats.map((seat) => (seat === null ? null : `${name}${seat}`)));
  const flat = ids.flat().filter((each) => each !== null);
  const tab =
    stop && flat.includes(stop)
      ? stop
      : (picked.find((each) => flat.includes(each)) ?? flat.find((each) => !taken.includes(each)) ?? flat[0]);
  const full = max !== undefined && picked.length >= max;

  function press(seat: string) {
    if (disabled || taken.includes(seat)) return;
    if (picked.includes(seat)) setPicked(picked.filter((each) => each !== seat));
    // With room for one, the next one takes its place.
    else if (max === 1) setPicked([seat]);
    else if (!full) setPicked([...picked, seat]);
  }
  function go(event: KeyboardEvent<HTMLElement>) {
    const now = (event.target as HTMLElement).dataset.seat;
    if (!now) return;
    const y = ids.findIndex((row) => row.includes(now));
    const x = ids[y].indexOf(now);
    const seats = ids[y].filter((each) => each !== null);
    const at = seats.indexOf(now);
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl" ? -1 : 1;
    // The nearest seat in the next row that has any.
    const row = (way: 1 | -1) => {
      for (let to = y + way; ids[to]; to += way) {
        const near = ids[to]
          .map((seat, place) => ({ seat, far: Math.abs(place - x) }))
          .filter(({ seat }) => seat !== null)
          .sort((a, b) => a.far - b.far)[0];
        if (near) return near.seat;
      }
    };
    const next = {
      ArrowRight: seats[at + rtl],
      ArrowLeft: seats[at - rtl],
      ArrowDown: row(1),
      ArrowUp: row(-1),
      Home: seats[0],
      End: seats.at(-1),
    }[event.key];
    if (!next) return;
    event.preventDefault();
    setStop(next);
    box.current?.querySelector<HTMLElement>(`[data-seat="${CSS.escape(next)}"]`)?.focus();
  }

  return (
    <div
      role="group"
      aria-label={label}
      {...props}
      ref={box}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "w-full min-w-0 text-start",
        sizes[size],
        disabled && "opacity-45",
      )}
    >
      <div onKeyDown={go} className="overflow-auto [contain:inline-size] [scrollbar-width:thin]">
        <div className="mx-auto grid w-max gap-1.5 p-1">
          {front && <p className="mb-2 border-b border-(--btn-line) pb-1.5 text-center text-(--btn-muted)">{front}</p>}
          {sections.map((section, part) => (
            <div
              key={part}
              role={section.label ? "group" : undefined}
              aria-label={typeof section.label === "string" ? section.label : undefined}
              className={cn("grid gap-1.5", part > 0 && "mt-4")}
            >
              {section.label && <p className="text-center font-medium">{section.label}</p>}
              {section.rows.map(({ name, seats }) => (
                <div
                  key={name}
                  role="group"
                  aria-label={`${text.row} ${name}`}
                  className="flex items-center justify-center gap-1.5"
                >
                  <span aria-hidden className="w-5 shrink-0 text-center font-mono text-(--btn-muted)">
                    {name}
                  </span>
                  {seats.map((seat, index) => {
                    if (seat === null) return <span key={index} aria-hidden className="size-(--seat) shrink-0" />;
                    const id = `${name}${seat}`;
                    const state = taken.includes(id) ? "taken" : picked.includes(id) ? "picked" : "free";
                    const off = disabled || state === "taken" || (full && max !== 1 && state === "free");
                    return (
                      <button
                        key={index}
                        type="button"
                        data-seat={id}
                        tabIndex={id === tab ? 0 : -1}
                        aria-pressed={state === "picked"}
                        aria-disabled={off || undefined}
                        aria-label={`${text.row} ${name}, ${text.seat} ${seat}, ${text[state]}`}
                        onFocus={() => setStop(id)}
                        onClick={() => press(id)}
                        className={cn(
                          seatShape,
                          "shrink-0 transition-colors duration-150",
                          shape[state],
                          off ? "cursor-not-allowed" : "cursor-pointer",
                          state === "free" && (off ? "opacity-55" : "hover:border-(--btn-tone) hover:bg-(--btn-soft)"),
                          lineInside,
                        )}
                      >
                        {state === "picked" ? <CheckIcon size="1.25em" weight="bold" /> : seat}
                      </button>
                    );
                  })}
                  <span aria-hidden className="w-5 shrink-0 text-center font-mono text-(--btn-muted)">
                    {name}
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
      <ul
        ref={onScreen}
        className="kazi-list mt-4 flex flex-wrap justify-center gap-x-4 gap-y-2 text-(--btn-muted) [--seat:1.125rem]"
      >
        {(["free", "picked", "taken"] as const).map((state) => (
          <li key={state} className="flex items-center gap-1.5">
            <span aria-hidden className={cn(seatShape, "rounded-[min(0.25rem,var(--btn-corner))]", shape[state])}>
              {state === "picked" && <CheckIcon size={12} weight="bold" />}
            </span>
            {text[state]}
          </li>
        ))}
      </ul>
      {foot?.(picked, (seat) => setPicked(picked.filter((each) => each !== seat)))}
    </div>
  );
}
