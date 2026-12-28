"use client";

import { Children, Fragment, useId, useRef, type ReactNode } from "react";
import { autofill } from "@/lib/autofill";
import { cn } from "@/lib/cn";
import type { InputProps } from "./input";
import { fact } from "./parts/button-parts";
import { Field, join, typed, useText } from "./parts/field-parts";

export type InputGroupProps = Omit<
  InputProps,
  "labelAt" | "before" | "after" | "end" | "clearable" | "stepper" | "labels" | "count" | "icon"
> & {
  /** What stands before the words: fixed text, an icon, a Button or a Dropdown. Give several in a list. */
  start?: ReactNode;
  /** What stands after them. */
  end?: ReactNode;
};

/** Fixed words get a shade, and anything else its own place, no taller than the field. */
const Side = ({ children, end }: { children: ReactNode; end?: boolean }) => (
  <>
    {Children.toArray(children).map((child, index) => (
      <Fragment key={index}>
        {typeof child === "string" ? (
          <span
            className={cn(
              "flex h-full shrink-0 items-center bg-(--btn-soft) px-3 text-(--btn-muted) select-none first:rounded-s-[min(0.625rem,var(--btn-corner))] last:rounded-e-[min(0.625rem,var(--btn-corner))]",
              fact,
              end ? "border-s border-(--btn-line)" : "border-e border-(--btn-line)",
            )}
          >
            {child}
          </span>
        ) : (
          <span className="flex h-full shrink-0 cursor-default items-center px-[3px] [--row:calc(var(--btn)-0.625rem)] [&_button]:h-(--row)! [&_button]:rounded-[min(0.4375rem,var(--btn-corner))]! [&_button:has(>svg:only-child)]:w-(--row)! [&>svg]:mx-2 [&>svg]:size-[1.15em] [&>svg]:text-(--btn-muted)">
            {child}
          </span>
        )}
      </Fragment>
    ))}
  </>
);

export function InputGroup({
  start,
  end,
  type = "text",
  label,
  hint,
  error,
  variant,
  size,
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
  id,
  disabled,
  ref,
  ...props
}: InputGroupProps) {
  const own = useId();
  const name = id ?? own;
  const input = useRef<HTMLInputElement>(null);
  const { text, onChange: follow } = useText(input, { value, defaultValue, onChange, onValueChange });
  return (
    <Field
      id={name}
      text={text}
      off={disabled}
      given={{ label, hint, error, variant, size, errorMotion, accent, theme, motion, corners, className, style }}
    >
      <span className="-mx-3 flex h-full min-w-0 flex-1 items-center">
        <Side>{start}</Side>
        <input
          {...autofill(props.autoComplete)}
          {...props}
          ref={join(input, ref)}
          id={name}
          type={type}
          value={value}
          defaultValue={defaultValue}
          onChange={follow}
          disabled={disabled}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={
            [props["aria-describedby"], (error || hint) && `${name}-note`].filter(Boolean).join(" ") || undefined
          }
          className={cn(
            typed,
            "h-full flex-1 px-3",
            type === "number" && "[appearance:textfield] tabular-nums [&::-webkit-inner-spin-button]:appearance-none",
            type === "search" && "[&::-webkit-search-cancel-button]:appearance-none",
          )}
        />
        <Side end>{end}</Side>
      </span>
    </Field>
  );
}
