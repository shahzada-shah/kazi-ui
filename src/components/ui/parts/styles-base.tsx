"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { PickBase, type PickBaseProps } from "./pick-base";
import { CheckIcon, ImageIcon } from "./signs";

export type StyleChoice = {
  value: string;
  /** What it is called. Left out, it is the value. */
  name?: string;
  /** The address of a picture made in this style. */
  picture?: string;
  /** Anything you draw in place of a picture. */
  preview?: ReactNode;
  /** Cannot be chosen. */
  disabled?: boolean;
};
export type StylesBaseProps<Choice extends StyleChoice = StyleChoice> = PickBaseProps & {
  /** The styles to choose from. */
  items?: readonly Choice[];
  /** One row that can be moved, or as many rows as it takes. */
  wrap?: boolean;
};

const NONE: readonly never[] = [];
const wide = { small: "[--wide:4.5rem]", medium: "[--wide:5.5rem]", large: "[--wide:7rem]" };

export function StylesBase<Choice extends StyleChoice>({
  items = NONE,
  wrap = false,
  label = "Style",
  size = "medium",
  className,
  foot,
  ...props
}: StylesBaseProps<Choice> & {
  /** Under the row. It gets the one that is chosen. */
  foot?: (chosen: Choice | undefined) => ReactNode;
}) {
  return (
    <PickBase
      {...props}
      label={label}
      size={size}
      className={cn(wide[size], className)}
      items={items.map((item) => ({ value: item.value, name: item.name ?? item.value, off: item.disabled, item }))}
      row={
        wrap
          ? "grid grid-cols-[repeat(auto-fill,minmax(var(--wide),1fr))] gap-3"
          : "-m-px flex gap-3 overflow-x-auto p-px pb-1 [scrollbar-width:thin]"
      }
      tile={({ off }, on) =>
        cn(
          "grid content-start gap-1.5 rounded-[min(0.625rem,var(--btn-corner))] transition-colors duration-150",
          !wrap && "w-(--wide) shrink-0",
          on ? "text-(--btn-text)" : "text-(--btn-muted)",
          !on && !off && !props.disabled && "hover:text-(--btn-text)",
          off && "opacity-50",
        )
      }
      foot={foot && ((picked) => foot(items.find(({ value }) => value === picked)))}
    >
      {({ name, item }, on) => (
        <>
          <span
            aria-hidden
            className={cn(
              "relative block aspect-square w-full overflow-clip rounded-[min(0.625rem,var(--btn-corner))] border bg-(--btn-soft) transition-[border-color] duration-150",
              on ? "border-(--btn-live)" : "border-(--btn-line) group-hover/pick:border-(--btn-faint)",
            )}
          >
            {item.preview ??
              (item.picture ? (
                <img src={item.picture} alt="" loading="lazy" className="size-full object-cover" />
              ) : (
                <span className="grid size-full place-items-center">
                  <ImageIcon className="size-4" />
                </span>
              ))}
            {on && (
              <span className="absolute end-1 bottom-1 grid size-4.5 place-items-center rounded-full bg-(--btn-live-solid) text-(--btn-live-on)">
                <CheckIcon size={12} weight="bold" />
              </span>
            )}
          </span>
          <span className={cn("truncate text-center text-[0.8125rem] leading-snug", on && "font-medium")}>{name}</span>
        </>
      )}
    </PickBase>
  );
}
