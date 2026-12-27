"use client";

import { useId, useRef, type ComponentProps, type ReactNode } from "react";
import { useFormReset } from "@/hooks/use-form-reset";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Checkbox, type CheckboxProps } from "./checkbox";
import type { ButtonSize } from "./parts/button-props";
import { choiceFrame } from "./parts/choice-parts";

export type CheckboxGroupItem = {
  label: string;
  /** What you get when it is checked. Left out, it is the label. */
  value?: string;
  /** A quieter line under the words. */
  hint?: ReactNode;
  disabled?: boolean;
};
export type CheckboxGroupProps = Omit<ComponentProps<"div">, "defaultValue" | "onChange" | "children"> &
  Look & {
    /** What all of them are about. */
    label?: string;
    /** A line under it that helps. */
    hint?: ReactNode;
    /** What is wrong with them. It takes the place of the hint, and is read out. */
    error?: ReactNode;
    /** The boxes, as words or with more to say. */
    items?: readonly (string | CheckboxGroupItem)[];
    /** What is checked, when you keep it yourself. */
    value?: readonly string[];
    /** What is checked at the start. */
    defaultValue?: readonly string[];
    /** Runs on every change, with all that is checked, in the order of the list. */
    onValueChange?: (value: string[]) => void;
    /** Adds a box on top that checks all of them, or none. A text says what it is called. */
    all?: boolean | string;
    /** The most that can be checked. The others rest until one is let go. */
    max?: number;
    /** Each on its own, or as a card. */
    variant?: "plain" | "card";
    /** How large they are. */
    size?: ButtonSize;
    /** Puts them beside each other. */
    inline?: boolean;
    /** How the check comes in, as in Checkbox. */
    checkMotion?: CheckboxProps["checkMotion"];
    /** The name of the value in a form. It is sent once for each that is checked. */
    name?: string;
    /** Marks that one of them has to be checked. Say what is missing with `error`. */
    required?: boolean;
    /** Dims all of them. */
    disabled?: boolean;
  };

const NO_ITEMS: readonly CheckboxGroupItem[] = [];
const NOTHING: readonly string[] = [];

export function CheckboxGroup({
  label,
  hint,
  error,
  items = NO_ITEMS,
  value,
  defaultValue = NOTHING,
  onValueChange,
  all = false,
  max,
  variant = "plain",
  size = "medium",
  inline = false,
  checkMotion,
  name,
  required,
  disabled = false,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  id,
  ...props
}: CheckboxGroupProps) {
  const own = useId();
  const base = id ?? own;
  const list = items.map((item) =>
    typeof item === "string" ? { label: item, value: item } : { ...item, value: item.value ?? item.label },
  ) as (CheckboxGroupItem & { value: string })[];
  const [picked, setPicked] = useKept<readonly string[]>(value, defaultValue, (next) => onValueChange?.([...next]));
  const first = useRef<HTMLInputElement>(null);
  useFormReset(first, () => setPicked(defaultValue));
  const looks = { accent, theme, motion, corners };
  const frame = choiceFrame({ size, ...looks });
  const boxed = variant === "card";
  // One that is off keeps what it has, also when all are checked or let go.
  const free = list.filter((item) => !item.disabled);
  const on = free.filter((item) => picked.includes(item.value)).length;
  const set = (keep: (item: (typeof list)[number]) => boolean) =>
    setPicked(list.filter(keep).map((item) => item.value));
  const full = max !== undefined && picked.length >= max;
  const parent = Boolean(all) && max === undefined && list.length > 1;
  return (
    <div
      {...props}
      {...frame.attributes}
      id={base}
      role="group"
      aria-labelledby={label ? `${base}-question` : props["aria-labelledby"]}
      aria-describedby={error || hint ? `${base}-help` : undefined}
      className={cn("min-w-0 text-start", frame.className, className)}
      style={{ ...frame.style, ...style }}
    >
      {label && (
        <p id={`${base}-question`} className="font-medium">
          {label}
          {required && (
            <span className="text-(--btn-muted)">
              <span aria-hidden> *</span>
              <span className="sr-only">, required</span>
            </span>
          )}
        </p>
      )}
      <p
        id={`${base}-help`}
        aria-live="polite"
        className={cn("text-[0.925em] leading-snug text-pretty", error ? "text-(--btn-red)" : "text-(--btn-muted)")}
      >
        {error || hint}
      </p>
      {parent && (
        <div className={cn("border-b border-(--btn-line) pb-2.5", (label || error || hint) && "mt-2.5")}>
          <Checkbox
            {...looks}
            size={size}
            checkMotion={checkMotion}
            label={typeof all === "string" ? all : "All of them"}
            checked={on === 0 ? false : on === free.length ? true : "mixed"}
            disabled={disabled || !free.length}
            onCheckedChange={(yes) => set((item) => (item.disabled ? picked.includes(item.value) : yes))}
          />
        </div>
      )}
      <div
        className={cn(
          (parent || label || error || hint) && "mt-2.5",
          inline
            ? boxed
              ? "grid grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))] gap-2"
              : "flex flex-wrap gap-x-6 gap-y-2.5"
            : cn("grid justify-items-start", boxed ? "gap-2" : "gap-2.5"),
        )}
      >
        {list.map((item, index) => {
          const checked = picked.includes(item.value);
          return (
            <Checkbox
              key={item.value}
              {...looks}
              ref={index === 0 ? first : undefined}
              variant={variant}
              size={size}
              checkMotion={checkMotion}
              label={item.label}
              hint={item.hint}
              name={name}
              value={item.value}
              aria-invalid={Boolean(error) || undefined}
              checked={checked}
              disabled={disabled || item.disabled || (full && !checked)}
              onCheckedChange={(yes) => set((each) => (each.value === item.value ? yes : picked.includes(each.value)))}
            />
          );
        })}
      </div>
    </div>
  );
}
