"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { look, type Look } from "@/lib/look";
import type { ButtonSize } from "./button-props";
import { buttonColors, edged, fact, outlined, paces } from "./button-parts";

/* What a check box, a radio button and a switch are drawn with. Under each is the real input, so forms, keys and screen readers work as they always do. */

export const choiceSizes = {
  small: "text-[0.8125rem] leading-5 [--mark:1rem] [--text-line:1.25rem]",
  medium: "text-[0.9375rem] leading-6 [--mark:1.125rem] [--text-line:1.5rem]",
  large: "text-base leading-6 [--mark:1.375rem] [--text-line:1.5rem]",
};

/** The real input. It lies over what is drawn, a little larger for a finger. */
export const realInput =
  "absolute -inset-1.5 z-1 m-0 size-[calc(100%+0.75rem)] cursor-pointer appearance-none opacity-0 disabled:cursor-default pointer-coarse:-inset-3 pointer-coarse:size-[calc(100%+1.5rem)]";

/** A thin line around what is drawn, while someone moves with the keyboard. */
export const lineAround =
  "has-focus-visible:outline-1 has-focus-visible:outline-offset-2 has-focus-visible:outline-solid has-focus-visible:outline-(--btn-muted)";

export const readPace = (speed: keyof typeof paces | number) =>
  typeof speed === "number" ? Math.max(0, Math.min(speed, 800)) : paces[speed];

const card = cn(edged, "rounded-[min(0.875rem,var(--btn-corner))] p-3.5 [--fill:var(--btn-panel)]");

/** The mark and the words beside it, on one line of text. A press anywhere on it counts. */
export function Choice({
  id,
  mark,
  label,
  icon,
  detail,
  hint,
  error,
  boxed = false,
  on,
  off = false,
  last = false,
  className,
  ...props
}: {
  id: string;
  mark: ReactNode;
  label?: ReactNode;
  icon?: ReactNode;
  detail?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  boxed?: boolean;
  on: boolean;
  off?: boolean;
  /** Puts the mark after the words. */ last?: boolean;
  className?: string;
}) {
  const note = error || hint;
  const place = <span className="flex h-(--text-line) shrink-0 items-center">{mark}</span>;
  return (
    <label
      {...props}
      className={cn(
        "group/choice relative inline-flex max-w-full gap-2.5 text-start select-none",
        off ? "cursor-default opacity-45" : "cursor-pointer",
        last && "justify-between gap-4",
        boxed &&
          cn(
            card,
            "flex w-full",
            !on && !off && "hover:[--btn-edge:linear-gradient(var(--btn-faint),var(--btn-faint))]",
          ),
        className,
      )}
    >
      {boxed && (
        <span
          data-frame=""
          aria-hidden
          className={cn(
            outlined,
            "origin-top-left transition-opacity duration-200",
            error ? "border-(--btn-red)" : !on && "opacity-0",
          )}
        />
      )}
      {!last && place}
      {icon && (
        <span
          aria-hidden
          className="flex h-(--text-line) shrink-0 items-center text-(--btn-muted) [&_svg]:size-[1.2em]"
        >
          {icon}
        </span>
      )}
      {(label || note) && (
        <span className="min-w-0 flex-1">
          <span
            id={`${id}-label`}
            className={cn("block tracking-[-0.005em] text-pretty", (boxed || note) && "font-medium")}
          >
            {label}
          </span>
          {note && (
            <span
              id={`${id}-note`}
              className={cn(
                "block text-[0.925em] leading-snug text-pretty",
                error ? "text-(--btn-red)" : "text-(--btn-muted)",
              )}
            >
              {note}
            </span>
          )}
        </span>
      )}
      {detail && (
        <span id={`${id}-detail`} className={cn("flex h-(--text-line) shrink-0 items-center text-(--btn-muted)", fact)}>
          {detail}
        </span>
      )}
      {last && place}
    </label>
  );
}

/** Names the input by its words alone, and reads the rest as a description. */
export const namedBy = (id: string, { label, note, detail }: { label: boolean; note: boolean; detail?: boolean }) => ({
  "aria-labelledby": label ? `${id}-label` : undefined,
  "aria-describedby": [detail && `${id}-detail`, note && `${id}-note`].filter(Boolean).join(" ") || undefined,
});

export function choiceFrame({ size, accent, theme, motion, corners }: Look & { size: ButtonSize }) {
  const { style, ...attributes } = look({ accent, theme, motion, corners });
  return {
    attributes,
    className: cn("text-(--btn-text)", choiceSizes[size]),
    style: { ...buttonColors(Boolean(theme), Boolean(accent)), ...style },
  };
}
