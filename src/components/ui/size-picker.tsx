"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { PickBase, type PickBaseProps } from "./parts/pick-base";

export type SizeItem = {
  /** What is written on it, such as `M` or `42`. */
  label: string;
  /** What you get when it is picked. Left out, it is the label. */
  value?: string;
  /** The whole word, for screen readers, such as `Medium`. */
  name?: string;
  /** Shows it with a line through it, and it cannot be picked. */
  soldOut?: boolean;
};
export type SizePickerProps = PickBaseProps & {
  /** The sizes, as words or with more to say. */
  items?: readonly (string | SizeItem)[];
  /** Stands across from the label, such as a link to a size guide. */
  guide?: ReactNode;
  /** What is said of one that is sold out. */
  soldOutLabel?: string;
};

const NONE: readonly SizeItem[] = [];

export function SizePicker({
  label = "Size",
  items = NONE,
  guide,
  soldOutLabel = "sold out",
  ...props
}: SizePickerProps) {
  const list = items.map((item) => {
    const size: SizeItem = typeof item === "string" ? { label: item } : item;
    return {
      ...size,
      value: size.value ?? size.label,
      name: size.name ?? size.label,
      off: size.soldOut && soldOutLabel,
    };
  });
  return (
    <PickBase
      {...props}
      label={label}
      items={list}
      beside={guide}
      row="grid grid-cols-[repeat(auto-fill,minmax(3.5rem,1fr))] gap-2"
      tile={(item, on) =>
        cn(
          "grid h-(--btn) place-items-center overflow-hidden rounded-[min(0.625rem,var(--btn-corner))] border px-1.5 font-medium tabular-nums transition-colors duration-150",
          on ? "border-(--btn-solid) bg-(--btn-solid) text-(--btn-on)" : "border-(--btn-line) bg-(--btn-panel)",
          !on && !item.off && "hover:border-(--btn-faint)",
          item.off && "border-dashed text-(--btn-muted)",
        )
      }
    >
      {(item) => (
        <>
          <span className="max-w-full truncate">{item.label}</span>
          {item.off && (
            <svg
              aria-hidden
              viewBox="0 0 10 10"
              preserveAspectRatio="none"
              className="absolute inset-0 size-full stroke-(--btn-line)"
            >
              <path d="M0 10 10 0" vectorEffect="non-scaling-stroke" />
            </svg>
          )}
        </>
      )}
    </PickBase>
  );
}
