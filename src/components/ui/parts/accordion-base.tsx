"use client";

import { useId, useState, type ComponentProps, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { look, type Look } from "@/lib/look";
import type { ButtonSize } from "./button-props";
import { buttonColors, edged, fact, lineInside, useStill } from "./button-parts";
import { readPace } from "./choice-parts";
import { Reveal } from "./reveal";
import { Smooth } from "./smooth";

export type AccordionItem = {
  title: string;
  /** Its name in `value`. Left out, it is the title. */
  value?: string;
  /** What is folded away. */
  content?: ReactNode;
  icon?: ReactNode;
  /** A quieter line under the title. */
  hint?: string;
  /** A few quiet letters at the end, such as a count. */
  detail?: ReactNode;
  disabled?: boolean;
};

export type AccordionBaseProps = Omit<ComponentProps<"div">, "defaultValue" | "onChange" | "children"> &
  Look & {
    /** The rows, with what is folded away in them. */
    items?: readonly AccordionItem[];
    /** One open at a time, or as many as people like. */
    mode?: "single" | "multiple";
    /** Which rows are open, by value. */
    value?: readonly string[];
    /** Which rows are open at the start. */
    defaultValue?: readonly string[];
    /** Runs when a row opens or closes, with all that are open. */
    onValueChange?: (value: string[]) => void;
    /** Rows with a hairline between them, one card around all of them, or a card for each. */
    variant?: "line" | "card" | "split";
    /** How large the rows are. */
    size?: ButtonSize;
    /** What shows that a row opens. */
    sign?: "chevron" | "plus";
    /** The level of the titles as headings, so they fit in the outline of the page. */
    level?: 2 | 3 | 4 | 5 | 6;
    /** Grows and shrinks in one calm move when what is in an open row changes. */
    smooth?: boolean;
    /** How it opens: it unfolds, the words also settle into place, or it is there at once. */
    openMotion?: "unfold" | "settle" | "none";
    /** How fast it does, by name or in milliseconds up to 800. */
    openSpeed?: "slow" | "normal" | "fast" | number;
  };

const plain = (text: string): ReactNode => text;
const NO_ITEMS: readonly AccordionItem[] = [];
const rowSizes = {
  small: "text-[0.8125rem] [--y:0.625rem] [--x:0.875rem]",
  medium: "text-[0.9375rem] [--y:0.875rem] [--x:1rem]",
  large: "text-[1.0625rem] [--y:1.125rem] [--x:1.25rem]",
};

export function AccordionBase({
  items = NO_ITEMS,
  mode = "single",
  value,
  defaultValue = [],
  onValueChange,
  variant = "line",
  size = "medium",
  sign = "chevron",
  level = 3,
  smooth = false,
  openMotion = "settle",
  openSpeed = "normal",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  id,
  mark = plain,
  ...props
}: AccordionBaseProps & {
  /** Draws the words of a title or a hint. */
  mark?: (text: string) => ReactNode;
}) {
  const own = useId();
  const base = id ?? own;
  const [kept, setKept] = useState<readonly string[]>(defaultValue);
  const open = value ?? kept;
  const kind = useStill(motion) ? "none" : openMotion;
  const time = readPace(openSpeed);
  const Title = `h${level}` as const;
  const { style: accented, ...attributes } = look({ accent, theme, motion, corners });

  function press(name: string) {
    const next = open.includes(name)
      ? open.filter((each) => each !== name)
      : mode === "single"
        ? [name]
        : [...open, name];
    setKept(next);
    onValueChange?.(next);
  }

  // Up and down from title to title. Tab still stops at each.
  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!/^(ArrowUp|ArrowDown|Home|End)$/.test(event.key) || !(event.target as HTMLElement).matches("[data-row]"))
      return;
    const rows = [...event.currentTarget.querySelectorAll<HTMLElement>("[data-row]:not(:disabled)")].filter(
      (row) => row.closest("[data-accordion]") === event.currentTarget,
    );
    const at = rows.indexOf(event.target as HTMLElement);
    event.preventDefault();
    const next = { ArrowUp: at - 1, ArrowDown: at + 1, Home: 0, End: rows.length - 1 }[event.key]!;
    rows[(next + rows.length) % rows.length]?.focus();
  }

  const lined = variant === "line";
  const surface = cn(edged, "rounded-[min(1rem,var(--btn-corner))] [--fill:var(--btn-panel)]");
  return (
    <div
      {...props}
      {...attributes}
      id={base}
      data-accordion=""
      onKeyDown={(event) => {
        props.onKeyDown?.(event);
        onKeyDown(event);
      }}
      className={cn(
        "w-full min-w-0 text-start text-(--btn-text)",
        rowSizes[size],
        variant === "card" && cn(surface, "overflow-clip"),
        variant === "split" && "grid gap-2",
        className,
      )}
      style={{ ...buttonColors(Boolean(theme), Boolean(accent)), ...accented, ...style }}
    >
      {items.map((item, index) => {
        const name = item.value ?? item.title;
        const on = open.includes(name);
        const each = `${base}-${index}`;
        return (
          <div
            key={name}
            className={cn(
              variant === "split"
                ? cn(
                    surface,
                    "overflow-clip transition-colors duration-200",
                    !on && !item.disabled && "hover:[--btn-edge:linear-gradient(var(--btn-faint),var(--btn-faint))]",
                  )
                : "not-first:border-t not-first:border-(--btn-line)",
            )}
          >
            <Title className="text-[length:inherit] font-medium">
              <button
                type="button"
                id={`${each}-title`}
                data-row=""
                aria-expanded={on}
                aria-controls={`${each}-body`}
                disabled={item.disabled}
                onClick={() => press(name)}
                className={cn(
                  "group/row flex w-full items-center gap-3 py-(--y) text-start font-medium select-none disabled:cursor-default disabled:opacity-45 [&_svg]:shrink-0",
                  lined ? "px-0.5" : "px-(--x)",
                  lineInside,
                  "rounded-[inherit]",
                )}
              >
                {item.icon && (
                  <span aria-hidden className="flex text-(--btn-muted) [&_svg]:size-[1.2em]">
                    {item.icon}
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="block tracking-[-0.005em] text-pretty">{mark(item.title)}</span>
                  {item.hint && (
                    <span className="block text-[0.9em] font-normal text-(--btn-muted)">{mark(item.hint)}</span>
                  )}
                </span>
                {item.detail !== undefined && <span className={cn("text-(--btn-muted)", fact)}>{item.detail}</span>}
                <Sign kind={sign} on={on} time={kind === "none" ? 0 : time} />
              </button>
            </Title>
            <Reveal
              id={`${each}-body`}
              role="region"
              aria-labelledby={`${each}-title`}
              open={on}
              time={time}
              still={kind === "none"}
            >
              <div
                className={cn(
                  "leading-relaxed text-(--btn-muted)",
                  lined
                    ? cn("px-0.5 pb-(--y)", item.icon && "ps-[calc(0.125rem+1.2em+0.75rem)]")
                    : "mx-1 mb-1 rounded-[min(0.75rem,var(--btn-corner))] border border-(--btn-line) bg-(--btn-well) px-[calc(var(--x)-0.3125rem)] py-[calc(var(--y)*0.85)]",
                )}
                style={
                  kind === "settle"
                    ? {
                        translate: on ? "0 0" : "0 -0.5rem",
                        transition: `translate ${time * 1.2}ms cubic-bezier(0.22, 1, 0.36, 1)`,
                      }
                    : undefined
                }
              >
                <Smooth on={smooth} still={kind === "none"}>
                  {item.content}
                </Smooth>
              </div>
            </Reveal>
          </div>
        );
      })}
    </div>
  );
}

/** The arrow turns over. Of the plus, the upright line lies down on the other. */
const Sign = ({ kind, on, time }: { kind: "chevron" | "plus"; on: boolean; time: number }) => {
  const turn = {
    transformOrigin: "8px 8px",
    transition: time ? `rotate ${time}ms cubic-bezier(0.22, 1, 0.36, 1)` : "none",
  };
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="size-4 text-(--btn-muted) transition-colors group-hover/row:text-(--btn-tone)"
    >
      {kind === "plus" ? (
        <>
          <path d="M3.25 8h9.5" style={{ ...turn, rotate: on ? "180deg" : "0deg" }} />
          <path d="M8 3.25v9.5" style={{ ...turn, rotate: on ? "90deg" : "0deg" }} />
        </>
      ) : (
        <path d="m4 6.25 4 4 4-4" style={{ ...turn, rotate: on ? "180deg" : "0deg" }} />
      )}
    </svg>
  );
};
