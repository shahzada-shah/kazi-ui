"use client";

import { useId, type ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import { edged, fact, outlined } from "./parts/button-parts";
import { lineAround, namedBy, realInput } from "./parts/choice-parts";
import { Framed, type FramedProps } from "./parts/framed";
import { CheckIcon } from "./parts/signs";

export type ChoiceTile = {
  title: string;
  /** What you get when it is picked. Left out, it is the title. */
  value?: string;
  /** A line under the title. */
  hint?: ReactNode;
  icon?: ReactNode;
  /** A few quiet letters, such as a price. */
  detail?: string;
  disabled?: boolean;
};

export type ChoiceTilesProps<Mode extends "single" | "multiple" = "single"> = FramedProps & {
  /** The options, with what each one says. */
  items?: readonly ChoiceTile[];
  /** Pick one, or pick several. */
  mode?: Mode;
  /** What is picked. A list when there can be several. */
  value?: Mode extends "multiple" ? string[] : string | null;
  /** What is picked at the start. */
  defaultValue?: Mode extends "multiple" ? string[] : string | null;
  /** Runs on every change. */
  onValueChange?: (value: Mode extends "multiple" ? string[] : string) => void;
  /** How narrow a tile can get before the next one goes on a new line, in pixels. */
  minWidth?: number;
  /** The name of the value in a form. */
  name?: string;
  /** It has to be filled in. */
  required?: boolean;
};

const NONE: readonly ChoiceTile[] = [];

export function ChoiceTiles<Mode extends "single" | "multiple" = "single">({
  items = NONE,
  mode,
  value,
  defaultValue,
  onValueChange,
  minWidth = 160,
  name,
  required,
  disabled,
  ...given
}: ChoiceTilesProps<Mode>) {
  const id = useId();
  const several = mode === "multiple";
  const [kept, setKept] = useKept<string | string[] | null>(
    value,
    defaultValue ?? null,
    onValueChange as (value: string | string[] | null) => void,
  );
  const picked = Array.isArray(kept) ? kept : kept ? [kept] : [];
  return (
    <Framed
      id={id}
      group
      role={several ? "group" : "radiogroup"}
      aria-required={(!several && required) || undefined}
      given={{ ...given, disabled }}
    >
      <div
        className="grid gap-2"
        style={{ gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${minWidth}px), 1fr))` }}
      >
        {items.map((item, index) => {
          const key = item.value ?? item.title;
          const on = picked.includes(key);
          const each = `${id}-${index}`;
          const off = disabled || item.disabled;
          return (
            <label
              key={key}
              className={cn(
                edged,
                "relative flex min-w-0 flex-col gap-3 rounded-[min(1rem,var(--btn-corner))] p-4 select-none [--fill:var(--btn-panel)]",
                lineAround,
                off ? "cursor-default" : "cursor-pointer",
                item.disabled && !disabled && "opacity-45",
                !on && !off && "hover:[--btn-edge:linear-gradient(var(--btn-faint),var(--btn-faint))]",
              )}
            >
              <span aria-hidden className={cn(outlined, "transition-opacity duration-200", !on && "opacity-0")} />
              <span className="flex min-h-5 items-start justify-between gap-3">
                {item.icon ? (
                  <span
                    aria-hidden
                    className={cn(
                      "flex transition-colors [&_svg]:size-5",
                      on ? "text-(--btn-tone)" : "text-(--btn-muted)",
                    )}
                  >
                    {item.icon}
                  </span>
                ) : (
                  <span className="font-medium">{item.title}</span>
                )}
                <span
                  aria-hidden
                  className={cn(
                    "grid size-5 shrink-0 place-items-center border transition-colors duration-150",
                    several ? "rounded-[min(0.375rem,var(--btn-corner))]" : "rounded-full",
                    on ? "border-(--btn-solid) bg-(--btn-solid) text-(--btn-on)" : "border-(--btn-faint)",
                  )}
                >
                  <CheckIcon
                    weight="bold"
                    size="0.75rem"
                    className={cn("transition-[opacity,scale] duration-150", !on && "scale-50 opacity-0")}
                  />
                </span>
              </span>
              <span className="min-w-0">
                <span id={`${each}-label`} className={cn("block font-medium text-pretty", !item.icon && "sr-only")}>
                  {item.title}
                </span>
                {item.hint && (
                  <span
                    id={`${each}-note`}
                    className="block text-[0.8125rem] leading-snug text-pretty text-(--btn-muted)"
                  >
                    {item.hint}
                  </span>
                )}
                {item.detail && (
                  <span id={`${each}-detail`} className={cn("mt-2 block text-(--btn-muted)", fact)}>
                    {item.detail}
                  </span>
                )}
              </span>
              <input
                {...namedBy(each, { label: true, note: Boolean(item.hint), detail: Boolean(item.detail) })}
                type={several ? "checkbox" : "radio"}
                name={name ?? id}
                form={name ? undefined : `${id}-none`}
                value={key}
                checked={on}
                required={!several && required}
                disabled={off}
                onChange={() => setKept(several ? (on ? picked.filter((one) => one !== key) : [...picked, key]) : key)}
                className={cn(realInput, "inset-0! size-full!")}
              />
            </label>
          );
        })}
      </div>
    </Framed>
  );
}
