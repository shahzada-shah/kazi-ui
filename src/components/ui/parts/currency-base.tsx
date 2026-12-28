"use client";

import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ComponentProps,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { autofill } from "@/lib/autofill";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import { marksOf, readAmount, showAmount, tidyAmount } from "./amount";
import { fact } from "./button-parts";
import { Field, join, typed } from "./field-parts";
import type { FieldBaseProps } from "./field-props";

export type CurrencyBaseProps = Omit<
  ComponentProps<"input">,
  "size" | "type" | "value" | "defaultValue" | "min" | "max" | "step"
> &
  Omit<FieldBaseProps, "labelAt" | "count" | "onValueChange"> & {
    /** The amount as a plain number, when you keep it yourself. Nothing is `null`. */
    value?: number | null;
    /** The amount at the start. */
    defaultValue?: number | null;
    /** Called with a plain number, or with `null` once it is empty. */
    onValueChange?: (value: number | null) => void;
    /** Which money it is, by its three letters, such as `EUR`. */
    currency?: string;
    /** Whose way of writing it follows, such as `de-DE`. */
    locale?: string;
    /** Shows the sign, or the three letters. */
    show?: "symbol" | "code";
    /** Also takes amounts below zero. */
    negative?: boolean;
    /** How much the up and down arrow keys change it. */
    step?: number;
  };

/** An amount that stays tidy while it is typed. */
export function CurrencyBase({
  value,
  defaultValue = null,
  onValueChange,
  currency = "USD",
  locale = "en-US",
  show = "symbol",
  negative = false,
  step = 1,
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
  onFocus,
  onBlur,
  sign,
  fit,
  ...props
}: CurrencyBaseProps & {
  /** Takes the place of the sign. */
  sign?: ReactNode;
  /** Has the last word on an amount, once someone is done with it. */
  fit?: (value: number | null) => number | null;
}) {
  const own = useId();
  const field = id ?? own;
  const input = useRef<HTMLInputElement>(null);
  const caret = useRef<number | null>(null);
  const marks = marksOf(locale, currency);
  const [amount, setAmount] = useKept<number | null>(value, defaultValue, onValueChange);
  const [draft, setDraft] = useState<string | null>(null);
  const [inside, setInside] = useState(false);
  // While someone types, their words stay as long as they mean the same.
  const text =
    inside && draft !== null && readAmount(draft, marks) === amount
      ? draft
      : amount === null
        ? inside && draft === "-"
          ? "-"
          : ""
        : showAmount(amount, locale, marks);

  useLayoutEffect(() => {
    // The cursor stays behind the digit it was behind, whatever marks came in.
    if (caret.current === null || !input.current) return;
    const { value: now } = input.current;
    let [at, left] = [now.length, caret.current];
    while (left > 0 && at > 0) if (/[0-9]/.test(now[--at])) left--;
    // Before a mark, so Backspace takes a digit and not the mark.
    if (marks.group && now[at - 1] === marks.group) at--;
    input.current.setSelectionRange(at, at);
    caret.current = null;
  });

  function type(event: ChangeEvent<HTMLInputElement>) {
    const { value: raw, selectionStart } = event.target;
    caret.current = raw.slice(selectionStart ?? raw.length).replace(/[^0-9]/g, "").length;
    // A point on the number keys is what the country calls a decimal mark.
    const typedMark = (event.nativeEvent as InputEvent).data;
    const said =
      (typedMark === "." || typedMark === ",") && typedMark !== marks.decimal && !raw.includes(marks.decimal)
        ? raw.slice(0, (selectionStart ?? 1) - 1) + marks.decimal + raw.slice(selectionStart ?? raw.length)
        : raw;
    const next = tidyAmount(said, locale, marks, negative);
    setDraft(next);
    const number = readAmount(next, marks);
    if (number !== amount) setAmount(number);
  }
  function keys(event: KeyboardEvent<HTMLInputElement>) {
    onKeyDown?.(event);
    if (event.defaultPrevented || !/^Arrow(Up|Down)$/.test(event.key)) return;
    event.preventDefault();
    const moved = Number(((amount ?? 0) + (event.key === "ArrowUp" ? step : -step)).toFixed(marks.places));
    const next = negative ? moved : Math.max(0, moved);
    setDraft(null);
    setAmount(fit ? fit(next) : next);
  }
  const mark = sign ?? (
    <span className={cn("shrink-0 text-(--btn-muted) select-none", fact)}>
      {show === "code" ? marks.code : marks.sign}
    </span>
  );
  const last = show === "code" || marks.after;
  return (
    <Field
      id={field}
      text={text}
      off={disabled}
      given={{ label, hint, error, variant, size, errorMotion, accent, theme, motion, corners, className, style }}
    >
      {!sign && !last && mark}
      <input
        {...autofill(props.autoComplete)}
        inputMode={marks.places ? "decimal" : "numeric"}
        {...props}
        ref={join(input, ref)}
        id={field}
        type="text"
        value={text}
        disabled={disabled}
        placeholder={props.placeholder ?? showAmount(0, locale, marks)}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={[props["aria-describedby"], `${field}-money`, (error || hint) && `${field}-note`]
          .filter(Boolean)
          .join(" ")}
        onChange={type}
        onKeyDown={keys}
        onFocus={(event: FocusEvent<HTMLInputElement>) => {
          onFocus?.(event);
          setInside(true);
        }}
        onBlur={(event: FocusEvent<HTMLInputElement>) => {
          onBlur?.(event);
          setInside(false);
          setDraft(null);
          const settled = fit ? fit(amount) : amount;
          if (settled !== amount) setAmount(settled);
        }}
        className={cn(typed, "h-full flex-1 font-mono text-[0.93em] tracking-tight tabular-nums")}
      />
      {(sign || last) && mark}
      <span id={`${field}-money`} className="sr-only">
        {currency}
      </span>
      {name && <input type="hidden" name={name} value={amount ?? ""} />}
    </Field>
  );
}
