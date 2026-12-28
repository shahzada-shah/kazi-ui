"use client";

import { useId, useLayoutEffect, useRef, type ComponentProps, type ReactNode } from "react";
import { autofill } from "@/lib/autofill";
import { cn } from "@/lib/cn";
import { useStill } from "./parts/button-parts";
import { Field, InsideLabel, join, typed, useText } from "./parts/field-parts";
import type { FieldBaseProps } from "./parts/field-props";

export type TextareaProps = Omit<ComponentProps<"textarea">, "value" | "defaultValue"> &
  FieldBaseProps & {
    /** What is in it, when you keep it yourself. */
    value?: string;
    /** What is in it at the start. */
    defaultValue?: string;
    /** How many lines it starts with. */
    rows?: number;
    /** It grows with the text up to this many lines, and scrolls from there. The same number as `rows` keeps it still. */
    maxRows?: number;
    /** A row under the text, inside the box, such as buttons that send or attach. */
    bar?: ReactNode;
    /** Makes Enter send it, and Shift and Enter start a new line. */
    onSend?: (value: string) => void;
  };

export function Textarea({
  rows = 3,
  maxRows = 10,
  bar,
  onSend,
  label,
  labelAt = "above",
  hint,
  error,
  variant,
  size,
  count = false,
  errorMotion,
  onValueChange,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  value,
  defaultValue,
  onChange,
  onKeyDown,
  placeholder,
  id,
  disabled,
  ref,
  ...props
}: TextareaProps) {
  const own = useId();
  const name = id ?? own;
  const input = useRef<HTMLTextAreaElement>(null);
  const still = useStill(motion);
  const { text, onChange: follow } = useText(input, { value, defaultValue, onChange, onValueChange });
  const inside = labelAt === "inside" && Boolean(label);

  // As tall as its text. It measures again when it gets wider or narrower.
  useLayoutEffect(() => {
    const element = input.current;
    if (!element) return;
    let width = 0;
    const fit = () => {
      const { style } = element;
      const from = element.offsetHeight;
      style.transition = "none";
      style.height = "auto";
      const line = parseFloat(getComputedStyle(element).lineHeight) || 20;
      const room = element.offsetHeight - rows * line;
      const most = maxRows * line + room;
      const to = Math.min(element.scrollHeight, Math.max(most, element.offsetHeight));
      style.overflowY = element.scrollHeight > to + 1 ? "auto" : "hidden";
      if (width && !still && from !== to) {
        style.height = `${from}px`;
        void element.offsetHeight;
        style.transition = "height 180ms cubic-bezier(0.22, 1, 0.36, 1)";
      }
      style.height = `${to}px`;
      width = element.offsetWidth;
    };
    fit();
    if (typeof ResizeObserver === "undefined") return;
    const watch = new ResizeObserver(() => element.offsetWidth !== width && fit());
    watch.observe(element);
    return () => watch.disconnect();
  }, [text, rows, maxRows, still, size]);

  return (
    <Field
      tall
      id={name}
      text={text}
      max={props.maxLength}
      off={disabled}
      given={{
        label,
        labelAt,
        hint,
        error,
        variant,
        size,
        count,
        errorMotion,
        accent,
        theme,
        motion,
        corners,
        className,
        style,
      }}
    >
      <textarea
        {...autofill(props.autoComplete)}
        {...props}
        ref={join(input, ref)}
        id={name}
        rows={rows}
        value={value}
        defaultValue={defaultValue}
        onChange={follow}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          // Enter also ends a word in Japanese, Chinese and Korean, and that one does not send.
          if (
            !onSend ||
            event.defaultPrevented ||
            event.key !== "Enter" ||
            event.shiftKey ||
            event.nativeEvent.isComposing
          )
            return;
          event.preventDefault();
          if (event.currentTarget.value.trim()) onSend(event.currentTarget.value);
        }}
        disabled={disabled}
        placeholder={placeholder ?? " "}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={
          [props["aria-describedby"], (error || hint) && `${name}-note`].filter(Boolean).join(" ") || undefined
        }
        className={cn(
          typed,
          "peer block resize-none px-3.5 py-2.5 leading-[1.5] [scrollbar-width:thin]",
          inside && "pt-6 placeholder:opacity-0 focus:placeholder:opacity-100",
        )}
      />
      {inside && (
        <InsideLabel tall id={name} still={still}>
          {label}
        </InsideLabel>
      )}
      {bar && <div className="flex cursor-default items-center gap-1 p-2 pt-1">{bar}</div>}
    </Field>
  );
}
