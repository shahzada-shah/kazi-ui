"use client";

import { useId, useRef, useState, type ClipboardEvent, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { edged, outlined, useStill } from "./button-parts";
import { Framed, noteId, type FramedProps } from "./framed";
import { join, useText } from "./field-parts";

export type CodeBaseProps = Omit<
  ComponentProps<"input">,
  "size" | "type" | "value" | "defaultValue" | "style" | "maxLength"
> &
  FramedProps & {
    /** How many letters or digits it has. */
    length?: number;
    /** Only digits, or letters as well. */
    kind?: "numbers" | "text";
    /** What is in it, when you keep it yourself. */
    value?: string;
    /** What is in it at the start. */
    defaultValue?: string;
    /** Runs on every change. */
    onValueChange?: (value: string) => void;
    /** Runs once the last one is in. */
    onComplete?: (value: string) => void;
  };

const NONE: readonly number[] = [];

/** One real field lies over the boxes, so a paste, a code from a message and a password manager all work. */
export function CodeBase({
  length = 6,
  kind = "numbers",
  value,
  defaultValue,
  onValueChange,
  onComplete,
  onChange,
  label,
  hint,
  error,
  size,
  disabled,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  id,
  ref,
  breaks = NONE,
  tint,
  ...props
}: CodeBaseProps & {
  /** Puts a line after these. */
  breaks?: readonly number[];
  /** Classes for every box. */
  tint?: string;
}) {
  const own = useId();
  const base = id ?? own;
  const input = useRef<HTMLInputElement>(null);
  const [at, setAt] = useState<number | null>(null);
  const still = useStill(motion);
  const clean = (text: string) => text.replace(kind === "numbers" ? /\D/g : /[^\p{L}\p{N}]/gu, "").slice(0, length);
  const {
    text,
    onChange: follow,
    write,
  } = useText(input, {
    value,
    defaultValue,
    onChange(event) {
      event.target.value = clean(event.target.value);
      onChange?.(event);
    },
    onValueChange(next) {
      onValueChange?.(next);
      if (next.length === length && next !== text) onComplete?.(next);
    },
  });
  const look = () => {
    const element = input.current;
    setAt(element && document.activeElement === element ? Math.min(element.selectionStart ?? 0, length - 1) : null);
  };
  const boxes: ReactNode[] = Array.from({ length }, (_, index) => (
    <span
      key={index}
      aria-hidden
      className={cn(
        edged,
        "relative grid h-[calc(var(--btn)+0.5rem)] min-w-0 flex-1 place-items-center rounded-[min(0.6875rem,var(--btn-corner))] font-mono text-[1.15em] tabular-nums [--fill:var(--btn-well)]",
        tint,
      )}
    >
      {text[index] && (
        <span className={cn(!still && "transition-[opacity,scale] duration-150 starting:scale-75 starting:opacity-0")}>
          {text[index]}
        </span>
      )}
      {at === index && !text[index] && <span className="h-[1.1em] w-px bg-(--btn-live) motion-safe:animate-pulse" />}
      <span
        className={cn(
          outlined,
          "transition-opacity duration-150",
          error ? "border-(--btn-red)" : at !== index && "opacity-0",
        )}
      />
    </span>
  ));
  for (const [added, place] of [...breaks].sort((a, b) => a - b).entries())
    boxes.splice(
      place + added,
      0,
      <span key={`line-${place}`} aria-hidden className="h-px w-2 shrink-0 self-center bg-(--btn-faint)" />,
    );
  return (
    <Framed id={base} given={{ label, hint, error, size, disabled, accent, theme, motion, corners, className, style }}>
      <div dir="ltr" className="relative flex gap-1.5" style={{ maxWidth: `${length * 3.25 + breaks.length}rem` }}>
        {boxes}
        <input
          autoComplete="one-time-code"
          autoCapitalize="none"
          spellCheck={false}
          {...props}
          ref={join(input, ref)}
          id={base}
          type="text"
          inputMode={kind === "numbers" ? "numeric" : "text"}
          disabled={disabled}
          aria-label={props["aria-label"] ?? (label ? undefined : "Code")}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={noteId(base, { hint, error })}
          value={value}
          defaultValue={defaultValue}
          minLength={length}
          onChange={(event) => {
            follow(event);
            look();
          }}
          onPaste={(event: ClipboardEvent<HTMLInputElement>) => {
            props.onPaste?.(event);
            if (event.defaultPrevented) return;
            // Codes come with spaces and lines, which would use up the room.
            event.preventDefault();
            write(clean(event.clipboardData.getData("text")));
          }}
          onSelect={look}
          onFocus={(event) => {
            props.onFocus?.(event);
            // It goes on where the code ends.
            const end = event.currentTarget.value.length;
            event.currentTarget.setSelectionRange(end, end);
            look();
          }}
          onBlur={(event) => {
            props.onBlur?.(event);
            setAt(null);
          }}
          className="absolute inset-0 size-full cursor-text appearance-none border-0 bg-transparent text-base text-transparent caret-transparent opacity-0 outline-none disabled:cursor-default"
        />
      </div>
    </Framed>
  );
}
