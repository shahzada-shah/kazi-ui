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
import { useKept } from "@/hooks/use-kept";
import { useReflow } from "@/hooks/use-reflow";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { fact, lineInside, useStill } from "./button-parts";
import type { ButtonSize } from "./button-props";
import { dress, panel } from "./dress";
import { GripIcon, PinIcon } from "./signs";

export type PinnedListItem = {
  id: string;
  /** What it is called. */
  label: string;
  /** A quieter line under it. */
  hint?: ReactNode;
  icon?: ReactNode;
  /** A few quiet letters at the end. */
  detail?: ReactNode;
  /** Makes the words a link. */
  href?: string;
  /** Makes the words a button. */
  onPress?: () => void;
};
export type PinnedBaseProps = Omit<ComponentProps<"div">, "children" | "defaultValue"> &
  Look & {
    /** The rows, in the order they have while they are not pinned. */
    items?: readonly PinnedListItem[];
    /** The pinned ones by their id, in their order, when you keep them yourself. */
    value?: readonly string[];
    /** The pinned ones at the start. */
    defaultValue?: readonly string[];
    /** Runs when one is pinned or let go. */
    onValueChange?: (pinned: readonly string[]) => void;
    /** What the rows have in common, for screen readers. */
    label?: string;
    /** The words over the two parts, and on the button. */
    labels?: Partial<typeof words>;
    /** Where one goes that is pinned: to the end of the pinned ones, or to the top. */
    pinTo?: "end" | "top";
    /** How large the rows are. */
    size?: ButtonSize;
    /** What it says where nothing is pinned. Left out, that part is not there. */
    empty?: ReactNode;
  };

const words = { pinned: "Pinned", all: "All", pin: "Pin", unpin: "Unpin" };
const NONE: readonly PinnedListItem[] = [];
const NOBODY: readonly string[] = [];
const rows = {
  small: "text-[0.8125rem] [--row:2.25rem]",
  medium: "text-sm [--row:2.75rem]",
  large: "text-[0.9375rem] [--row:3.25rem]",
};

export type PinnedParts = {
  /** Asked first. A text says why it does not go. */
  refuse?: (pinned: readonly string[]) => string | undefined;
  /** Beside the words over the pinned ones. */
  beside?: ReactNode;
  /** Under the pinned ones. */
  under?: ReactNode;
  /** Adds a handle to the pinned rows. */
  grip?: (
    item: PinnedListItem,
    move: (id: string, to: number) => void,
  ) => {
    onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
    onPointerDown: (event: PointerEvent<HTMLButtonElement>) => void;
    "aria-describedby"?: string;
  };
};

export function PinnedBase({
  items = NONE,
  value,
  defaultValue = NOBODY,
  onValueChange,
  label = "List",
  labels,
  pinTo = "end",
  size = "medium",
  empty,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  parts,
  ...props
}: PinnedBaseProps & { parts?: PinnedParts }) {
  const id = useId();
  const say = { ...words, ...labels };
  const still = useStill(motion);
  const box = useRef<HTMLDivElement>(null);
  const [kept, setKept] = useKept(value, defaultValue, onValueChange);
  const [moved, setMoved] = useState<string | null>(null);
  const [said, setSaid] = useState("");
  // One glide for both parts, so a row crosses from one to the other.
  useReflow(box, !still, { time: 300 });
  const pinned = kept.flatMap((each) => items.find((item) => item.id === each) ?? []);
  const others = items.filter((item) => !kept.includes(item.id));
  useLayoutEffect(() => {
    // The row was drawn anew in the other part. The keyboard goes along.
    if (moved) document.getElementById(`${id}-${moved.replace(/^\d+ /, "")}`)?.focus({ preventScroll: true });
  }, [moved, id]);
  const toggle = (item: PinnedListItem) => {
    const on = kept.includes(item.id);
    const why = on ? undefined : parts?.refuse?.(kept);
    if (why) return setSaid(why);
    const next = on
      ? kept.filter((each) => each !== item.id)
      : pinTo === "top"
        ? [item.id, ...kept]
        : [...kept, item.id];
    setKept(next);
    setMoved(`${next.length} ${item.id}`);
    setSaid(
      on
        ? `${item.label} is in ${say.all} again`
        : `${item.label} is pinned, ${next.indexOf(item.id) + 1} of ${next.length}`,
    );
  };
  const move = (name: string, to: number) => {
    const at = kept.indexOf(name);
    const place = Math.max(0, Math.min(kept.length - 1, to));
    if (at < 0 || place === at) return;
    const next = kept.filter((each) => each !== name);
    next.splice(place, 0, name);
    setKept(next);
    setSaid(`${items.find((item) => item.id === name)?.label}, ${place + 1} of ${next.length}`);
  };
  const row = (item: PinnedListItem, on: boolean) => {
    const inside = (
      <>
        {item.icon && (
          <span aria-hidden className="flex shrink-0 text-(--btn-muted) [&>svg]:size-4">
            {item.icon}
          </span>
        )}
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium">{item.label}</span>
          {item.hint && (
            <span className="block truncate text-[0.925em] leading-snug text-(--btn-muted)">{item.hint}</span>
          )}
        </span>
        {item.detail !== undefined && <span className={cn("shrink-0 text-(--btn-muted)", fact)}>{item.detail}</span>}
      </>
    );
    const shape =
      "flex min-w-0 flex-1 items-center gap-3 self-stretch py-1.5 ps-3.5 text-start text-inherit no-underline";
    const live = cn(shape, "cursor-pointer transition-colors duration-150 hover:bg-(--btn-soft)", lineInside);
    const grip = on && parts?.grip?.(item, move);
    return (
      <li
        key={item.id}
        data-flow={item.id}
        data-pin={on || undefined}
        className="group/pin relative flex min-h-(--row) items-center bg-(--btn-panel) not-first:border-t not-first:border-(--btn-line)"
      >
        {grip && (
          <button
            type="button"
            {...grip}
            data-grip=""
            aria-label={`Move ${item.label}`}
            className={cn(
              "-me-2 ms-1 grid h-8 w-6 shrink-0 cursor-grab touch-none place-items-center rounded-[min(0.375rem,var(--btn-corner))] text-(--btn-muted) hover:text-(--btn-tone) active:cursor-grabbing",
              lineInside,
            )}
          >
            <GripIcon className="size-4" />
          </button>
        )}
        {item.href ? (
          <a href={item.href} className={live}>
            {inside}
          </a>
        ) : item.onPress ? (
          <button type="button" onClick={item.onPress} className={live}>
            {inside}
          </button>
        ) : (
          <div className={shape}>{inside}</div>
        )}
        <button
          type="button"
          id={`${id}-${item.id}`}
          aria-pressed={on}
          aria-label={`${on ? say.unpin : say.pin} ${item.label}`}
          onClick={() => toggle(item)}
          className={cn(
            "mx-1.5 grid size-8 shrink-0 cursor-pointer place-items-center rounded-full transition-[color,background-color,opacity] duration-150 hover:bg-(--btn-soft) hover:text-(--btn-tone)",
            on
              ? "text-(--btn-tone)"
              : "text-(--btn-muted) opacity-60 group-hover/pin:opacity-100 focus-visible:opacity-100",
            lineInside,
          )}
        >
          <PinIcon
            weight={on ? "bold" : "regular"}
            className={cn("size-4", !still && "transition-[rotate] duration-200", !on && "rotate-45")}
          />
        </button>
      </li>
    );
  };
  const list = (name: string, all: readonly PinnedListItem[], on: boolean) => (
    <section aria-labelledby={`${id}:${on}`}>
      <div className="mb-1.5 flex items-baseline gap-2 px-1 text-[0.8125rem]">
        <h3 id={`${id}:${on}`} className="font-medium text-(--btn-muted)">
          {name}
        </h3>
        {on && parts?.beside}
      </div>
      <ul
        role="list"
        className={cn(
          panel,
          "relative m-0 list-none overflow-clip p-0 has-[[data-flow]:focus-within]:overflow-visible",
          all.length === 0 && "border-dashed",
        )}
      >
        {all.map((item) => row(item, on))}
        {all.length === 0 && (
          <li className="grid min-h-(--row) place-items-center px-4 text-center text-(--btn-muted)">
            {on ? empty : "Everything is pinned"}
          </li>
        )}
      </ul>
      {on && parts?.under}
    </section>
  );
  return (
    <div
      role="group"
      aria-label={label}
      {...props}
      ref={box}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "relative grid w-full min-w-0 gap-4 text-start",
        rows[size],
      )}
    >
      {(pinned.length > 0 || empty) && list(say.pinned, pinned, true)}
      {(others.length > 0 || items.length > 0) && list(say.all, others, false)}
      <span role="status" className="sr-only">
        {said}
      </span>
    </div>
  );
}
