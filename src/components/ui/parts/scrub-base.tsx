"use client";

import {
  useId,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { autofill } from "@/lib/autofill";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import { pull } from "@/lib/pull";
import { Field, join, typed } from "./field-parts";
import type { FieldBaseProps } from "./field-props";
import { GripIcon } from "./signs";

export type ScrubBaseProps = Omit<
  ComponentProps<"input">,
  "size" | "type" | "value" | "defaultValue" | "min" | "max" | "step"
> &
  Omit<FieldBaseProps, "labelAt" | "count" | "onValueChange"> & {
    /** The number, when you keep it yourself. */
    value?: number;
    /** The number at the start. */
    defaultValue?: number;
    /** Called with every new number. */
    onValueChange?: (value: number) => void;
    /** The least it can be. */
    min?: number;
    /** The most it can be. */
    max?: number;
    /** How much one arrow key, or a few pixels, changes it. */
    step?: number;
    /** What people drag, such as a letter or an icon. */
    handle?: ReactNode;
    /** How far to drag for one step, in pixels. */
    pixels?: number;
  };

const places = (number: number) => (String(number).split(".")[1] ?? "").length;

/** A number to drag sideways. It can always be typed too, and the arrow keys change it. */
export function ScrubBase({
  value,
  defaultValue = 0,
  onValueChange,
  min = -Infinity,
  max = Infinity,
  step = 1,
  handle,
  pixels = 4,
  name,
  label,
  hint,
  error,
  variant,
  size,
  errorMotion,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  id,
  disabled,
  ref,
  onKeyDown,
  onBlur,
  onChange,
  times = () => 1,
  after,
  ...props
}: ScrubBaseProps & {
  /** How much faster or slower it goes, from the keys that are held. */
  times?: (event: { shiftKey: boolean; altKey: boolean }) => number;
  /** Stands after the number. */
  after?: ReactNode;
}) {
  const own = useId();
  const field = id ?? own;
  const input = useRef<HTMLInputElement>(null);
  const [now, setNow] = useKept(value, defaultValue, onValueChange);
  const [draft, setDraft] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const fit = (next: number, fine = step) =>
    Number(Math.min(max, Math.max(min, next)).toFixed(Math.max(places(step), places(fine))));
  const set = (next: number, fine?: number) => {
    const kept = fit(next, fine);
    if (kept !== now) setNow(kept);
  };
  const read = (text: string) => {
    const number = Number(text.replace(",", "."));
    return text.trim() && Number.isFinite(number) ? number : null;
  };
  function drag(event: PointerEvent<HTMLElement>) {
    if (disabled || props.readOnly) return;
    event.preventDefault();
    event.stopPropagation();
    let [from, at, last] = [now, 0, now];
    setDragging(true);
    setDraft(null);
    pull(event, {
      move(x, _, moved) {
        // Every stretch counts at the speed it was dragged with.
        const by = step * times(moved);
        from += ((x - at) / pixels) * by;
        at = x;
        from = Math.min(max, Math.max(min, from));
        const next = fit(Math.round(from / by) * by, by);
        if (next !== last) setNow(next);
        last = next;
      },
      end(x) {
        setDragging(false);
        // A press that went nowhere is for typing.
        if (Math.abs(x) >= 2) return;
        input.current?.focus();
        input.current?.select();
      },
    });
  }
  function keys(event: KeyboardEvent<HTMLInputElement>) {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    const by = step * times(event);
    const base = draft === null ? now : (read(draft) ?? now);
    const next = {
      ArrowUp: base + by,
      ArrowDown: base - by,
      PageUp: base + step * 10,
      PageDown: base - step * 10,
      Enter: base,
    }[event.key];
    if (next === undefined) return;
    if (event.key !== "Enter") event.preventDefault();
    setDraft(null);
    // It stays as exact as it was typed.
    set(next, places(base) > places(by) ? base : by);
  }
  return (
    <Field
      id={field}
      text={String(now)}
      off={disabled}
      given={{ label, hint, error, variant, size, errorMotion, accent, theme, motion, corners, className, style }}
    >
      <span
        aria-hidden
        onPointerDown={drag}
        className={cn(
          "-ms-3 flex h-full min-w-9 shrink-0 cursor-ew-resize touch-none items-center justify-center rounded-s-[min(0.625rem,var(--btn-corner))] ps-3 pe-1 text-(--btn-muted) select-none hover:text-(--btn-tone) [&_svg]:size-4",
          dragging && "text-(--btn-tone)",
        )}
      >
        {handle ?? <GripIcon className="rotate-90" />}
      </span>
      <input
        {...autofill(props.autoComplete)}
        inputMode="decimal"
        {...props}
        ref={join(input, ref)}
        id={field}
        type="text"
        role="spinbutton"
        value={draft ?? String(now)}
        disabled={disabled}
        aria-valuenow={now}
        aria-valuemin={Number.isFinite(min) ? min : undefined}
        aria-valuemax={Number.isFinite(max) ? max : undefined}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={error || hint ? `${field}-note` : props["aria-describedby"]}
        onChange={(event) => {
          onChange?.(event);
          setDraft(event.target.value);
        }}
        onKeyDown={keys}
        onBlur={(event) => {
          onBlur?.(event);
          const number = draft === null ? null : read(draft);
          setDraft(null);
          if (number !== null) set(number, number);
        }}
        className={cn(typed, "h-full flex-1 font-mono text-[0.93em] tracking-tight tabular-nums")}
      />
      {after}
      {name && <input type="hidden" name={name} value={now} />}
    </Field>
  );
}
