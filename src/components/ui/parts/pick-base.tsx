"use client";

import { useId, useRef, type ReactNode } from "react";
import { useFormReset } from "@/hooks/use-form-reset";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import { lineAround, realInput } from "./choice-parts";
import { Framed, type FramedProps } from "./framed";

/** What a choice of one from a few drawn things takes. */
export type PickBaseProps = FramedProps & {
  /** What is picked, when you keep it yourself. */
  value?: string | null;
  /** What is picked at the start. */
  defaultValue?: string | null;
  /** Runs on every change. */
  onValueChange?: (value: string) => void;
  /** The name of the value in a form. */
  name?: string;
  /** It has to be filled in. */
  required?: boolean;
};

export type Pick = {
  value: string;
  /** What it is called, for everyone who does not see it. */
  name: string;
  /** Cannot be picked. A text says why, such as `sold out`. */
  off?: boolean | string;
};

/** One from a few. Under each is a real radio button, so keys, forms and screen readers work as they always do. */
export function PickBase<Item extends Pick>({
  items,
  value,
  defaultValue = null,
  onValueChange,
  name,
  required,
  beside,
  says,
  tile,
  row,
  children,
  foot,
  ...given
}: PickBaseProps & {
  items: readonly Item[];
  /** Stands across from the label. */
  beside?: ReactNode;
  /** Writes the name of what is picked after the label. */
  says?: boolean;
  /** The classes of one of them. */
  tile: (item: Item, on: boolean) => string;
  /** What is drawn in one of them. */
  children: (item: Item, on: boolean) => ReactNode;
  /** The row or the grid they stand in. */
  row: string;
  /** Under all of them. It gets what is picked. */
  foot?: (picked: string | null, set: (value: string) => void) => ReactNode;
}) {
  const id = useId();
  const first = useRef<HTMLInputElement>(null);
  const [picked, setPicked] = useKept<string | null>(
    value,
    defaultValue,
    onValueChange as (value: string | null) => void,
  );
  useFormReset(first, () => setPicked(defaultValue));
  const now = items.find((item) => item.value === picked);
  return (
    <Framed
      id={id}
      group
      role="radiogroup"
      aria-required={required || undefined}
      beside={
        (says || beside) && (
          <>
            <span aria-hidden className="min-w-0 truncate text-[0.93em] leading-tight text-(--btn-muted)">
              {says && now?.name}
            </span>
            {beside && <span className="ms-auto shrink-0">{beside}</span>}
          </>
        )
      }
      given={given}
    >
      <div className={row}>
        {items.map((item, index) => {
          const on = item.value === picked;
          const off = given.disabled || Boolean(item.off);
          return (
            <label
              key={item.value}
              title={says ? undefined : item.name}
              className={cn(
                "group/pick relative select-none",
                lineAround,
                off ? "cursor-default" : "cursor-pointer",
                tile(item, on),
              )}
            >
              {children(item, on)}
              <input
                ref={index === 0 ? first : undefined}
                type="radio"
                aria-label={typeof item.off === "string" ? `${item.name}, ${item.off}` : item.name}
                name={name ?? id}
                form={name ? undefined : `${id}-none`}
                value={item.value}
                checked={on}
                required={required}
                disabled={off}
                onChange={() => setPicked(item.value)}
                className={cn(realInput, "inset-0! size-full!")}
              />
            </label>
          );
        })}
      </div>
      {foot?.(picked, setPicked)}
    </Framed>
  );
}
